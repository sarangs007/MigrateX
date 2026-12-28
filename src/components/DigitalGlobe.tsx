import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { worldArcs, worldLandArcs } from './worldData';
import earthLightsUrl from '../assets/earth_lights.png';
import globeReference from '../assets/globe-reference.png';
import { Compass, RotateCw } from 'lucide-react';

interface DigitalGlobeProps {
  className?: string;
}

export const DigitalGlobe: React.FC<DigitalGlobeProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const testCanvas = document.createElement('canvas');
      return !!(testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl'));
    } catch {
      return false;
    }
  });
  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  // Reference to reset orientation
  const resetRotationRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !webglSupported) return;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 520;

    // 1. Scene, Camera, WebGL Renderer
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvasElement = renderer.domElement;
    canvasElement.style.width = '100%';
    canvasElement.style.height = '100%';
    canvasElement.style.display = 'block';
    container.appendChild(canvasElement);

    // Root interactive group (receives user drag orientation)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Balanced globe radius: 1.48 with camera at 8.4 provides the ideal visual scale
    const R = 1.48;
    const cyanColor = new THREE.Color('#62F5B1');

    // Earth group tilted with realistic axial tilt (~23.4 degrees) and slight forward pitch
    const earthGroup = new THREE.Group();
    earthGroup.rotation.z = -0.38;
    earthGroup.rotation.x = 0.14;
    rootGroup.add(earthGroup);

    // 2. Generate Base Earth Canvas Texture (Continents, Graticule & Landmasses)
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      // Deep space ocean base
      ctx.fillStyle = '#020b0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const project = (lon: number, lat: number): [number, number] => [
        ((lon + 180) / 360) * canvas.width,
        ((90 - lat) / 180) * canvas.height,
      ];

      // Draw shaded land polygons
      ctx.fillStyle = '#04221b';
      worldLandArcs.forEach((poly) => {
        ctx.beginPath();
        poly.forEach((ringIndices) => {
          let isFirst = true;
          ringIndices.forEach((idx) => {
            const arc = idx >= 0 ? worldArcs[idx] : [...worldArcs[~idx]].reverse();
            arc.forEach((pt, i) => {
              if (i === 0 && !isFirst) return;
              const [x, y] = project(pt[0], pt[1]);
              if (isFirst) {
                ctx.moveTo(x, y);
                isFirst = false;
              } else {
                ctx.lineTo(x, y);
              }
            });
          });
          ctx.closePath();
        });
        ctx.fill();
      });

      // Subtle land border stroke on texture
      ctx.strokeStyle = 'rgba(98, 245, 177, 0.45)';
      ctx.lineWidth = 1.2;
      worldArcs.forEach((arc) => {
        if (arc.length < 2) return;
        ctx.beginPath();
        const [startX, startY] = project(arc[0][0], arc[0][1]);
        ctx.moveTo(startX, startY);
        for (let i = 1; i < arc.length; i++) {
          const [x, y] = project(arc[i][0], arc[i][1]);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Graticule grid lines on texture (parallels & meridians)
      ctx.strokeStyle = 'rgba(98, 245, 177, 0.16)';
      ctx.lineWidth = 1;
      for (let lat = -75; lat <= 75; lat += 15) {
        const [, y] = project(0, lat);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      for (let lon = -180; lon <= 180; lon += 15) {
        const [x] = project(lon, 0);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
    }

    const landTexture = new THREE.CanvasTexture(canvas);
    landTexture.wrapS = THREE.RepeatWrapping;
    landTexture.wrapT = THREE.ClampToEdgeWrapping;
    landTexture.colorSpace = THREE.SRGBColorSpace;

    // Load Earth night lights texture
    const textureLoader = new THREE.TextureLoader();
    const lightsTexture = textureLoader.load(earthLightsUrl, () => {
      lightsTexture.needsUpdate = true;
    });
    lightsTexture.wrapS = THREE.RepeatWrapping;
    lightsTexture.wrapT = THREE.ClampToEdgeWrapping;

    // 3. Earth Core Sphere with custom shader
    const sphereGeometry = new THREE.SphereGeometry(R, 64, 64);
    const sphereMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uLandMap: { value: landTexture },
        uLightsMap: { value: lightsTexture },
        uColor: { value: cyanColor },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec2 vUv;
        varying vec3 vPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vUv = uv;
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uLandMap;
        uniform sampler2D uLightsMap;
        uniform vec3 uColor;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec2 vUv;

        void main() {
          vec4 landTex = texture2D(uLandMap, vUv);
          float lights = texture2D(uLightsMap, vUv).r;

          // Surface with dark emerald ocean and shaded continents
          vec3 surface = landTex.rgb;

          // Neon city lights sparkle and glow
          if (lights > 0.035) {
            float twinkle = 1.0 + 0.16 * sin(uTime * 3.0 + vUv.x * 50.0 + vUv.y * 30.0);
            vec3 neonLights = uColor * pow(lights, 1.25) * 2.8 * twinkle;
            surface += neonLights;
          }

          gl_FragColor = vec4(surface, 1.0);
        }
      `,
    });

    const earthMesh = new THREE.Mesh(sphereGeometry, sphereMaterial);
    earthMesh.renderOrder = 1;
    earthGroup.add(earthMesh);

    // 4. True 3D Vector Line Country Borders
    const latLonToVector3 = (lat: number, lon: number, radius: number): [number, number, number] => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      const x = -(radius * Math.sin(phi) * Math.cos(theta));
      const z = radius * Math.sin(phi) * Math.sin(theta);
      const y = radius * Math.cos(phi);
      return [x, y, z];
    };

    const borderCoords: number[] = [];
    worldArcs.forEach((arc) => {
      for (let i = 0; i < arc.length - 1; i++) {
        const p1 = latLonToVector3(arc[i][1], arc[i][0], R * 1.003);
        const p2 = latLonToVector3(arc[i + 1][1], arc[i + 1][0], R * 1.003);
        borderCoords.push(...p1, ...p2);
      }
    });

    const bordersGeometry = new THREE.BufferGeometry();
    bordersGeometry.setAttribute('position', new THREE.Float32BufferAttribute(borderCoords, 3));
    const bordersMaterial = new THREE.LineBasicMaterial({
      color: 0x62f5b1,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const bordersLines = new THREE.LineSegments(bordersGeometry, bordersMaterial);
    bordersLines.renderOrder = 2;
    earthGroup.add(bordersLines);

    // 5. True 3D Lat/Long Coordinate Grid
    const gridCoords: number[] = [];
    const gridRadius = R * 1.002;
    for (let lat = -75; lat <= 75; lat += 15) {
      const segs = 64;
      for (let s = 0; s < segs; s++) {
        const lon1 = (s / segs) * 360 - 180;
        const lon2 = ((s + 1) / segs) * 360 - 180;
        gridCoords.push(...latLonToVector3(lat, lon1, gridRadius), ...latLonToVector3(lat, lon2, gridRadius));
      }
    }
    for (let lon = -180; lon < 180; lon += 15) {
      const segs = 48;
      for (let s = 0; s < segs; s++) {
        const lat1 = (s / segs) * 160 - 80;
        const lat2 = ((s + 1) / segs) * 160 - 80;
        gridCoords.push(...latLonToVector3(lat1, lon, gridRadius), ...latLonToVector3(lat2, lon, gridRadius));
      }
    }

    const gridGeometry = new THREE.BufferGeometry();
    gridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(gridCoords, 3));
    const gridMaterial = new THREE.LineBasicMaterial({
      color: 0x62f5b1,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    });
    const gridLines = new THREE.LineSegments(gridGeometry, gridMaterial);
    gridLines.renderOrder = 2;
    earthGroup.add(gridLines);

    // 6. Glowing Cyber Orbital Ring (Saturn / Data Highway Ring)
    const ringInnerRadius = R * 1.25;
    const ringOuterRadius = R * 1.78;
    const ringGeometry = new THREE.RingGeometry(ringInnerRadius, ringOuterRadius, 128);

    const ringMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: cyanColor },
        uCoreColor: { value: new THREE.Color('#ffffff') },
        uInnerRadius: { value: ringInnerRadius },
        uOuterRadius: { value: ringOuterRadius },
      },
      vertexShader: `
        varying vec2 vLocalPos;
        void main() {
          vLocalPos = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform vec3 uCoreColor;
        uniform float uInnerRadius;
        uniform float uOuterRadius;
        varying vec2 vLocalPos;

        void main() {
          float r = length(vLocalPos);
          if (r < uInnerRadius || r > uOuterRadius) discard;

          float u = (r - uInnerRadius) / (uOuterRadius - uInnerRadius); // 0 (inner) to 1 (outer)
          float angle = atan(vLocalPos.y, vLocalPos.x); // -PI to PI
          float v = angle / 6.28318530718 + 0.5; // 0 to 1

          // 1. Glowing outer rail
          float outerRail = smoothstep(0.055, 0.005, abs(u - 0.96));

          // 2. Glowing inner rail
          float innerRail = smoothstep(0.055, 0.005, abs(u - 0.04));

          // 3. Middle guide tracks
          float midRail1 = smoothstep(0.03, 0.005, abs(u - 0.35)) * 0.45;
          float midRail2 = smoothstep(0.03, 0.005, abs(u - 0.68)) * 0.45;

          // 4. Translucent ring body glow
          float bodyGlow = (1.0 - abs(u - 0.5) * 1.6) * 0.16;

          // 5. Streaming high-speed data packets along the ring tracks
          float t1 = fract(v * 6.0 - uTime * 0.35);
          float p1 = smoothstep(0.0, 0.05, t1) * smoothstep(0.28, 0.23, t1);
          float lane1 = smoothstep(0.12, 0.02, abs(u - 0.80));
          float block1 = p1 * lane1;

          float t2 = fract(v * 8.0 - uTime * 0.45 + 0.45);
          float p2 = smoothstep(0.0, 0.04, t2) * smoothstep(0.22, 0.18, t2);
          float lane2 = smoothstep(0.12, 0.02, abs(u - 0.22));
          float block2 = p2 * lane2;

          float t3 = fract(v * 4.0 - uTime * 0.22 + 0.8);
          float p3 = smoothstep(0.0, 0.06, t3) * smoothstep(0.35, 0.29, t3);
          float lane3 = smoothstep(0.15, 0.02, abs(u - 0.52));
          float block3 = p3 * lane3;

          float blocks = block1 + block2 + block3;

          vec3 railColor = uColor * (outerRail * 1.5 + innerRail * 1.5 + midRail1 + midRail2 + bodyGlow);
          vec3 blockColor = mix(uColor, uCoreColor, 0.75) * blocks * 2.4;

          float alpha = clamp(outerRail * 0.95 + innerRail * 0.95 + midRail1 + midRail2 + bodyGlow * 1.5 + blocks * 0.9, 0.0, 1.0);

          gl_FragColor = vec4(railColor + blockColor, alpha * 0.95);
        }
      `,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });

    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    // Tilted ring matching reference image perspective:
    // Front half sweeps in front of southern hemisphere; back half sweeps behind northern hemisphere
    ringMesh.rotation.x = 1.18;
    ringMesh.rotation.y = -0.22;
    ringMesh.rotation.z = 0.16;
    ringMesh.renderOrder = 3;
    rootGroup.add(ringMesh);

    // 8. Orbiting Telemetry Particles around the Ring
    const particleCount = 48;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);
    const particleRadii = new Float32Array(particleCount);
    const particleAngles = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const radius = ringInnerRadius + Math.random() * (ringOuterRadius - ringInnerRadius);
      const angle = Math.random() * Math.PI * 2;
      particleRadii[i] = radius;
      particleAngles[i] = angle;
      particleSpeeds[i] = 0.2 + Math.random() * 0.3;
      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = Math.sin(angle) * radius;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.08;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0x62f5b1,
      size: 0.045,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    particles.rotation.copy(ringMesh.rotation);
    particles.renderOrder = 4;
    rootGroup.add(particles);

    // 9. Interactive Drag Controls & Smooth Animation Loop
    let targetRotationX = 0;
    let targetRotationY = 0;
    let currentRotationX = 0;
    let currentRotationY = 0;
    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let idleTime = 0;
    const autoRotateSpeed = 0.0035;

    resetRotationRef.current = () => {
      targetRotationX = 0;
      targetRotationY = 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      setIsInteracting(true);
      setHasInteracted(true);
      idleTime = 0;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      canvasElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevPointerX;
      const deltaY = e.clientY - prevPointerY;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;

      targetRotationY += deltaX * 0.007;
      targetRotationX = Math.max(-0.85, Math.min(0.85, targetRotationX + deltaY * 0.005));
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      setIsInteracting(false);
      canvasElement.releasePointerCapture?.(e.pointerId);
    };

    canvasElement.addEventListener('pointerdown', onPointerDown);
    canvasElement.addEventListener('pointermove', onPointerMove);
    canvasElement.addEventListener('pointerup', onPointerUp);
    canvasElement.addEventListener('pointercancel', onPointerUp);

    // 10. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const elapsedTime = clock.getElapsedTime();

      // Update shader uniforms
      sphereMaterial.uniforms.uTime.value = elapsedTime;
      ringMaterial.uniforms.uTime.value = elapsedTime;

      // Handle auto-rotation & user drag inertia
      if (!isDragging) {
        idleTime += delta;
        // Resume continuous Earth spin
        targetRotationY += autoRotateSpeed;
        if (idleTime > 2.0) {
          // Gently return tilt back to base angle
          targetRotationX += (0 - targetRotationX) * 0.02;
        }
      }

      currentRotationX += (targetRotationX - currentRotationX) * 0.08;
      currentRotationY += (targetRotationY - currentRotationY) * 0.08;

      // Earth spins on its polar axis
      earthMesh.rotation.y = currentRotationY;
      bordersLines.rotation.y = currentRotationY;
      gridLines.rotation.y = currentRotationY;

      // Subtle tilt from user drag interaction
      rootGroup.rotation.x = currentRotationX * 0.6;
      rootGroup.rotation.y = currentRotationX * 0.2;

      // Animate orbiting particles
      const posAttr = particleGeometry.attributes.position as THREE.BufferAttribute;
      const posArray = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        particleAngles[i] += particleSpeeds[i] * delta * 0.4;
        const r = particleRadii[i];
        posArray[i * 3] = Math.cos(particleAngles[i]) * r;
        posArray[i * 3 + 1] = Math.sin(particleAngles[i]) * r;
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // 11. Responsive Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          camera.aspect = newW / newH;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, newH);
        }
      }
    });

    resizeObserver.observe(container);

    // 12. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();

      canvasElement.removeEventListener('pointerdown', onPointerDown);
      canvasElement.removeEventListener('pointermove', onPointerMove);
      canvasElement.removeEventListener('pointerup', onPointerUp);
      canvasElement.removeEventListener('pointercancel', onPointerUp);

      if (container.contains(canvasElement)) {
        container.removeChild(canvasElement);
      }

      sphereGeometry.dispose();
      sphereMaterial.dispose();
      bordersGeometry.dispose();
      bordersMaterial.dispose();
      gridGeometry.dispose();
      gridMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      landTexture.dispose();
      lightsTexture.dispose();
      renderer.dispose();
    };
  }, [webglSupported]);

  const handleReset = useCallback(() => {
    resetRotationRef.current?.();
  }, []);

  if (!webglSupported) {
    return (
      <div className={`digital-globe ${className}`.trim()}>
        <img
          src={globeReference}
          alt="Glowing green 3D Earth with illuminated continents and orbital ring"
          className="digital-globe-image"
        />
      </div>
    );
  }

  return (
    <div
      className={`digital-globe relative w-full h-full select-none ${className}`.trim()}
      style={{ touchAction: 'none' }}
    >
      <div
        ref={containerRef}
        className={`w-full h-full relative ${
          isInteracting ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        title="Interactive 3D Globe - Click and drag to rotate"
      />

      {/* Subtle Interactive Badge / Controls */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 pointer-events-auto z-10">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#020B0A]/85 border border-[#62F5B1]/30 text-[11px] font-mono text-[#62F5B1] shadow-[0_0_15px_rgba(98,245,177,0.18)] backdrop-blur-md transition-opacity duration-300">
          <Compass className={`w-3.5 h-3.5 ${isInteracting ? 'animate-spin' : ''}`} />
          <span className="tracking-wide">
            {isInteracting ? 'Rotating 3D Earth' : 'Drag to explore'}
          </span>
          {hasInteracted && (
            <button
              onClick={handleReset}
              className="ml-1 p-0.5 rounded hover:bg-[#62F5B1]/20 text-[#62F5B1] transition cursor-pointer"
              title="Reset orientation"
              aria-label="Reset orientation"
            >
              <RotateCw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DigitalGlobe;

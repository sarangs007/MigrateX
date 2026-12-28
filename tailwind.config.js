/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          dark: '#020B0A',
          secondary: '#061513',
          card: '#071C18',
          cardHover: '#0b2621',
          surface: '#04100e',
        },
        brand: {
          primary: '#62F5B1',
          secondary: '#24C98B',
          dark: '#0e4a36',
          muted: '#1b634c',
        },
        text: {
          light: '#F5F7F6',
          muted: '#A9B8B5',
          dark: '#586b67',
        },
        neon: {
          border: 'rgba(98, 245, 177, 0.28)',
          glow: 'rgba(98, 245, 177, 0.18)',
          strong: 'rgba(98, 245, 177, 0.45)',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        handwriting: ['"Caveat"', '"Playpen Sans"', 'cursive'],
      },
      boxShadow: {
        'neon-glow': '0 0 25px -5px rgba(98, 245, 177, 0.25)',
        'neon-glow-lg': '0 0 45px -8px rgba(98, 245, 177, 0.35)',
        'neon-btn': '0 0 20px rgba(98, 245, 177, 0.4)',
        'card-glow': '0 8px 32px 0 rgba(2, 11, 10, 0.7), inset 0 0 0 1px rgba(98, 245, 177, 0.25)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
        'scanline': 'scanline 8s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.6', filter: 'drop-shadow(0 0 8px rgba(98, 245, 177, 0.3))' },
          '50%': { opacity: '1', filter: 'drop-shadow(0 0 20px rgba(98, 245, 177, 0.7))' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' },
        }
      }
    },
  },
  plugins: [],
}

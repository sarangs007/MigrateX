import React from 'react';
import { Zap, FileCode2, ShieldAlert, BarChart3 } from 'lucide-react';

interface FeatureHighlightsProps {
  className?: string;
}

export const FeatureHighlights: React.FC<FeatureHighlightsProps> = ({ className = '' }) => {
  const features = [
    {
      id: 'analysis',
      icon: Zap,
      title: 'AI-Powered Analysis',
      description: 'Understands your code. Finds what matters.',
      badge: 'AST Parser',
      metric: '100% Syntax Tree',
    },
    {
      id: 'migration',
      icon: FileCode2,
      title: 'Accurate Migration',
      description: 'Generates Playwright code with explanations.',
      badge: 'Zero Hallucination',
      metric: 'Auto-Wait Mapped',
    },
    {
      id: 'risk',
      icon: ShieldAlert,
      title: 'Risk Detection',
      description: 'Highlights complex areas before they break.',
      badge: 'Flakiness Scanner',
      metric: 'Thread Safety',
    },
    {
      id: 'reports',
      icon: BarChart3,
      title: 'Detailed Reports',
      description: 'Get insights, not just code.',
      badge: 'ROI Analytics',
      metric: 'Execution Metrics',
    },
  ];

  return (
    <div className={`w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
      <div className="relative rounded-3xl bg-[#071C18]/80 backdrop-blur-xl border border-[rgba(98,245,177,0.25)] shadow-[0_15px_40px_rgba(2,11,10,0.8),0_0_25px_rgba(98,245,177,0.08)] overflow-hidden">
        
        {/* Subtle top edge neon gradient line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#62F5B1] to-transparent opacity-60" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[rgba(98,245,177,0.15)]">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.id}
                className="group relative p-6 sm:p-7 flex flex-col justify-between hover:bg-[#092620]/50 transition-all duration-300"
              >
                {/* Background glow on hover */}
                <div className="absolute inset-0 bg-radial-at-c from-[rgba(98,245,177,0.06)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                <div>
                  {/* Top Bar: Icon + Step / Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-[#020B0A] border border-[rgba(98,245,177,0.3)] flex items-center justify-center text-[#62F5B1] shadow-[0_0_15px_rgba(98,245,177,0.15)] group-hover:border-[#62F5B1] group-hover:shadow-[0_0_22px_rgba(98,245,177,0.35)] group-hover:scale-105 transition-all duration-300">
                      <Icon className="w-6 h-6 stroke-[1.8]" />
                    </div>

                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#A9B8B5]/70 bg-[#020B0A]/80 px-2 py-0.5 rounded-full border border-[rgba(98,245,177,0.15)] group-hover:text-[#62F5B1] group-hover:border-[#62F5B1]/30 transition-colors">
                      {feature.badge}
                    </span>
                  </div>

                  {/* Heading */}
                  <h3 className="text-lg font-bold text-[#F5F7F6] group-hover:text-white mb-2 tracking-tight flex items-center justify-between">
                    <span>{feature.title}</span>
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-[#A9B8B5] leading-relaxed group-hover:text-[#c4d4d1] transition-colors">
                    {feature.description}
                  </p>
                </div>

                {/* Bottom Metric / Micro Indicator */}
                <div className="mt-5 pt-3 border-t border-[rgba(98,245,177,0.08)] flex items-center justify-between text-xs text-[#586b67] group-hover:text-[#24C98B] transition-colors font-mono">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#62F5B1]/60 group-hover:bg-[#62F5B1] group-hover:shadow-[0_0_6px_#62F5B1]" />
                    {feature.metric}
                  </span>
                  <span className="text-[11px] opacity-40 group-hover:opacity-100 transition-opacity">
                    0{idx + 1}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
export default FeatureHighlights;

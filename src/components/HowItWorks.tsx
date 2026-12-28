import React from 'react';
import { Layers, Scan, Cpu, CheckCircle, ArrowRight, Zap } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Scan & Parse AST',
      subtitle: 'Static Analysis of Selenium Java Suites',
      description: 'Upload your Java repository or link a Git branch. MigrateX creates a comprehensive Abstract Syntax Tree (AST) mapping all Page Objects, TestNG/JUnit fixtures, and WebDriver calls.',
      icon: Scan,
      badge: 'Java AST Engine',
    },
    {
      step: '02',
      title: 'Semantic Locator Mapping',
      subtitle: 'Fragile XPath to Modern Playwright Selectors',
      description: 'Translates brittle absolute XPaths and index-based CSS selectors into resilient user-facing role locators (getByRole, getByLabel, getByTestId) with fallback auto-healers.',
      icon: Layers,
      badge: 'Resilient Locators',
    },
    {
      step: '03',
      title: 'AI Transformation & Auto-Wait',
      subtitle: 'Eliminating Thread.sleep & Explicit Polls',
      description: 'Converts blocking WebDriverWait and sleep calls into Playwright built-in asynchronous auto-waiting actions and web-first assertions with zero boilerplate.',
      icon: Cpu,
      badge: 'Zero Flakiness',
    },
    {
      step: '04',
      title: 'Validation & Parity Report',
      subtitle: 'Side-by-Side Test Verification',
      description: 'Runs Playwright test suites in headless CI, comparing screenshot artifacts and assertion outcomes with legacy Selenium runs to certify 100% functional parity.',
      icon: CheckCircle,
      badge: 'Parity Certified',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#071C18] border border-[rgba(98,245,177,0.3)] text-xs font-mono text-[#62F5B1] uppercase tracking-wider mb-4">
            <Zap className="w-3.5 h-3.5 text-[#62F5B1]" />
            <span>4-Step Automated Pipeline</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7F6]">
            How <span className="text-neon-gradient">MigrateX</span> Works
          </h2>
          <p className="mt-3 text-base text-[#A9B8B5]">
            From entire legacy enterprise test suites to modern, lightning-fast Playwright suites in minutes.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group relative rounded-2xl bg-[#071C18]/80 backdrop-blur-xl border border-[rgba(98,245,177,0.22)] p-6 flex flex-col justify-between hover:border-[#62F5B1]/60 hover:shadow-[0_15px_40px_rgba(98,245,177,0.15)] transition-all duration-300"
              >
                {/* Step number watermark */}
                <div className="absolute top-4 right-4 text-4xl font-mono font-extrabold text-[rgba(98,245,177,0.06)] group-hover:text-[rgba(98,245,177,0.15)] transition-colors select-none">
                  {item.step}
                </div>

                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#020B0A] border border-[rgba(98,245,177,0.3)] flex items-center justify-center text-[#62F5B1] mb-5 shadow-[0_0_15px_rgba(98,245,177,0.1)] group-hover:border-[#62F5B1] group-hover:scale-105 transition-all">
                    <Icon className="w-6 h-6" />
                  </div>

                  <span className="text-[11px] font-mono text-[#62F5B1] tracking-wider uppercase bg-[#020B0A]/80 px-2.5 py-0.5 rounded-full border border-[rgba(98,245,177,0.2)] inline-block mb-3">
                    {item.badge}
                  </span>

                  <h3 className="text-lg font-bold text-[#F5F7F6] group-hover:text-white mb-1.5">
                    {item.title}
                  </h3>
                  
                  <h4 className="text-xs font-semibold text-[#24C98B] mb-3">
                    {item.subtitle}
                  </h4>

                  <p className="text-xs text-[#A9B8B5] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[rgba(98,245,177,0.08)] flex items-center justify-between text-xs text-[#586b67] group-hover:text-[#62F5B1] transition-colors">
                  <span className="font-mono">Stage {index + 1} of 4</span>
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
export default HowItWorks;

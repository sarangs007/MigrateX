import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DigitalGlobe } from './DigitalGlobe';

interface HeroProps {
  onGetStarted: () => void;
  onLearnMore: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onGetStarted, onLearnMore }) => {
  return (
    <section id="home" className="relative min-h-screen overflow-hidden bg-[#010b09] pt-28 pb-16 text-white flex flex-col justify-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_13%,rgba(98,245,177,0.12),transparent_30%),radial-gradient(circle_at_80%_30%,rgba(33,193,128,0.1),transparent_25%),radial-gradient(circle_at_15%_75%,rgba(98,245,177,0.04),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-30 hero-grid" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.25fr]">
          <div className="z-10 pt-4">
            <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-[rgba(98,245,177,0.25)] bg-[#061a17]/80 px-3 py-2 shadow-[0_0_18px_rgba(98,245,177,0.1)]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#62F5B1] shadow-[0_0_10px_rgba(98,245,177,0.85)]" />
              <span className="text-[10px] font-bold tracking-[0.24em] text-[#62F5B1] sm:text-[11px]">
                SELENIUM → PLAYWRIGHT
              </span>
            </div>

            <h1 className="max-w-[520px] text-5xl font-black leading-[0.95] tracking-[-0.06em] text-white sm:text-6xl lg:text-[5.15rem]">
              <span className="block">Migrate Your</span>
              <span className="block">Selenium Tests to</span>
              <span className="block text-[#62F5B1] drop-shadow-[0_0_18px_rgba(98,245,177,0.45)]">Playwright</span>
            </h1>

            <p className="mt-7 max-w-[560px] text-base leading-relaxed text-[#a8b9b5] sm:text-[1.08rem]">
              An intelligent, AI-assisted platform that analyzes, converts and modernizes your Selenium test suite with zero flakiness.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button
                onClick={onGetStarted}
                className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-[#62F5B1] px-7 py-3.5 text-base font-bold text-[#010b09] shadow-[0_0_25px_rgba(98,245,177,0.45)] transition hover:brightness-110 cursor-pointer"
              >
                <span>Start Migrating</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={onLearnMore}
                className="inline-flex items-center justify-center rounded-2xl border border-[rgba(98,245,177,0.45)] bg-transparent px-7 py-3.5 text-base font-semibold text-white transition hover:border-[#62F5B1] hover:text-[#62F5B1] cursor-pointer"
              >
                Learn More
              </button>
            </div>
          </div>

          <div className="relative flex min-h-[500px] w-full items-center justify-center lg:min-h-[680px]">
            <div className="relative h-[480px] w-full max-w-[580px] sm:h-[580px] sm:max-w-[700px] lg:h-[680px] lg:max-w-[840px] xl:max-w-[900px]">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-full w-full">
                  <DigitalGlobe />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;

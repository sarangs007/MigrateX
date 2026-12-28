import React from 'react';

interface FooterProps {
  onNavigate?: (tab: 'home' | 'about' | 'developers') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-[rgba(98,245,177,0.15)] bg-[#010b09] py-8 text-xs text-[#A9B8B5]/60 font-mono">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-6 h-6 rounded-md bg-[#071C18] border border-[rgba(98,245,177,0.4)] shadow-[0_0_8px_rgba(98,245,177,0.2)]">
            <svg className="w-3.5 h-3.5" viewBox="0 0 40 40" fill="none">
              <path
                d="M10 30V10L20 22L30 10V30"
                stroke="#62F5B1"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-sm font-bold text-white tracking-tight">
            Migrate<span className="text-[#62F5B1]">X</span>
          </span>
          <span className="text-[11px] text-[#A9B8B5]/50 hidden sm:inline">
            • AI-Assisted Selenium to Playwright Migration
          </span>
        </div>

        {/* Quick Nav Links */}
        <div className="flex items-center gap-6 text-xs font-medium">
          <button
            onClick={() => onNavigate?.('home')}
            className="hover:text-[#62F5B1] transition-colors cursor-pointer"
          >
            Home
          </button>
          <button
            onClick={() => onNavigate?.('about')}
            className="hover:text-[#62F5B1] transition-colors cursor-pointer"
          >
            About & Architecture
          </button>
          <button
            onClick={() => onNavigate?.('developers')}
            className="hover:text-[#62F5B1] transition-colors cursor-pointer"
          >
            Developers Team
          </button>
        </div>

        <div className="text-center sm:text-right text-[11px] text-[#A9B8B5]/50">
          © {new Date().getFullYear()} MigrateX. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;

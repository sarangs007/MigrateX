import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';

interface NavbarProps {
  currentTab: 'home' | 'about' | 'developers';
  onNavigate: (tab: 'home' | 'about' | 'developers') => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onNavigate,
  onOpenAuth,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About & Working' },
    { id: 'developers', label: 'Developers' },
  ] as const;

  const handleItemClick = (id: 'home' | 'about' | 'developers') => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 pb-3 pt-5 sm:px-6 lg:px-8">
      <div
        className={`mx-auto max-w-[1240px] rounded-2xl border border-[rgba(98,245,177,0.12)] bg-[#020b0a]/80 backdrop-blur-xl transition-all duration-300 ${
          isScrolled
            ? 'border-[rgba(98,245,177,0.25)] shadow-[0_10px_35px_rgba(2,11,10,0.9)]'
            : ''
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 lg:px-7">
          {/* Brand Logo */}
          <button
            onClick={() => handleItemClick('home')}
            className="group flex items-center focus:outline-none cursor-pointer"
          >
            <div className="migratex-brand mr-3 flex items-center justify-center">
              <span className="text-[2rem] font-black tracking-[-0.07em] leading-none text-[#f3f7f5]">
                Migrate
              </span>
              <span className="text-[2rem] font-black tracking-[-0.07em] leading-none text-[#62F5B1]">
                X
              </span>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={`relative px-4 py-2 text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-[#62F5B1]'
                      : 'text-[#dfece9] hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-2 -bottom-1 h-[2px] rounded-full bg-[#62F5B1] shadow-[0_0_12px_rgba(98,245,177,0.85)]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action Buttons */}
          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => onOpenAuth('login')}
              className="rounded-full border border-[rgba(98,245,177,0.28)] bg-[#091614]/80 px-5 py-2.5 text-sm font-medium text-white transition hover:border-[#62F5B1] hover:shadow-[0_0_18px_rgba(98,245,177,0.2)] cursor-pointer"
            >
              Login
            </button>
            <button
              onClick={() => onOpenAuth('register')}
              className="flex items-center gap-2 rounded-full bg-[#62F5B1] px-5 py-2.5 text-sm font-semibold text-[#010b09] shadow-[0_0_25px_rgba(98,245,177,0.4)] transition hover:brightness-105 cursor-pointer"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => onOpenAuth('register')}
              className="rounded-full bg-[#62F5B1] px-3.5 py-2 text-xs font-semibold text-[#010b09]"
            >
              Start
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(98,245,177,0.2)] bg-[#020b0a]/80 text-[#dfece9]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-[rgba(98,245,177,0.12)] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={`text-left rounded-xl px-3 py-2 text-sm ${
                    currentTab === item.id
                      ? 'bg-[#061513] text-[#62F5B1] font-semibold'
                      : 'text-[#dfece9]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-2 border-t border-[rgba(98,245,177,0.1)] flex gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('login');
                  }}
                  className="flex-1 py-2 text-xs font-semibold text-white rounded-lg border border-[rgba(98,245,177,0.3)] bg-[#071C18]"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('register');
                  }}
                  className="flex-1 py-2 text-xs font-semibold text-[#010b09] rounded-lg bg-[#62F5B1]"
                >
                  Get Started
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;

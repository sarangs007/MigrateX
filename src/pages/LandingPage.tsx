import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { FeatureHighlights } from '../components/FeatureHighlights';
import { AboutPage } from './AboutPage';
import { DevelopersPage } from './DevelopersPage';
import { AuthModal } from '../components/AuthModal';
import { Footer } from '../components/Footer';
import type { User } from '../lib/api';

interface LandingPageProps {
  onAuthenticated: (user: User, token: string) => void;
  sessionError?: string;
}

export type LandingTab = 'home' | 'about' | 'developers';

export const LandingPage: React.FC<LandingPageProps> = ({ onAuthenticated, sessionError }) => {
  const [currentTab, setCurrentTab] = useState<LandingTab>('home');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');

  // Synchronize navigation with browser hash (#home, #about, #developers)
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (hash === 'about') {
        setCurrentTab('about');
      } else if (hash === 'developers') {
        setCurrentTab('developers');
      } else {
        setCurrentTab('home');
      }
    };

    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const handleNavigate = (tab: LandingTab) => {
    setCurrentTab(tab);
    window.location.hash = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <div className="landing-page relative min-h-screen bg-[#020B0A] text-[#F5F7F6] overflow-x-hidden selection:bg-[#62F5B1]/30 selection:text-[#62F5B1] cyber-grid flex flex-col justify-between">
      {sessionError && (
        <div role="alert" className="fixed bottom-4 right-4 z-[60] max-w-md rounded-xl border border-amber-400/40 bg-[#071C18] px-4 py-3 text-sm text-amber-200 shadow-xl">
          Could not verify your saved session: {sessionError}
        </div>
      )}
      
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        onNavigate={handleNavigate}
        onOpenAuth={handleOpenAuth}
      />

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col">
        {currentTab === 'home' && (
          <>
            <Hero
              onGetStarted={() => handleOpenAuth('register')}
              onLearnMore={() => handleNavigate('about')}
            />
            <section id="features" className="py-16 relative">
              <FeatureHighlights />
            </section>
          </>
        )}

        {currentTab === 'about' && (
          <AboutPage
            onOpenAuth={handleOpenAuth}
            onNavigateToDevelopers={() => handleNavigate('developers')}
          />
        )}

        {currentTab === 'developers' && (
          <DevelopersPage
            onNavigateToHome={() => handleNavigate('home')}
            onNavigateToAbout={() => handleNavigate('about')}
          />
        )}
      </main>

      {/* Minimal Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Authentication Modal */}
      {authModalOpen && (
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authMode}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={onAuthenticated}
        />
      )}
    </div>
  );
};

export default LandingPage;
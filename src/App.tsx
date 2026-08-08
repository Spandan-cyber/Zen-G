import React, { useState, useEffect } from 'react';
import { ViewMode, UserPreferences, UserProfile } from './types';
import { HeaderNavigation } from './components/HeaderNavigation';
import { OnboardingModal } from './components/OnboardingModal';
import { AuthModal } from './components/AuthModal';
import { FindYourCenterView } from './components/FindYourCenterView';
import { ThoughtSanctuaryView } from './components/ThoughtSanctuaryView';
import { ZenInteractionsView } from './components/ZenInteractionsView';
import { SonicSanctuaryView } from './components/SonicSanctuaryView';

export function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('center');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);

  // User Profile Auth State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('zeng_demo_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      id: 'usr_alex',
      name: 'Alex Rivera',
      email: 'alex.rivera@zen-g.app',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      memberTier: 'Sanctuary Pro',
      joinedDate: 'Member since Jan 2026',
    };
  });

  const handleLogin = (user: UserProfile) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('zeng_demo_user', JSON.stringify(user));
    } catch (e) {}
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('zeng_demo_user');
    } catch (e) {}
  };

  // User preferences with localStorage persistence
  const [userPrefs, setUserPrefs] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem('serenity_user_prefs');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      ageRange: '25-34',
      goals: ['Ease Anxiety', 'Better Sleep', 'Mindfulness'],
      currentMood: 'Anxious',
      hasOnboarded: false,
    };
  });

  // Mindful streak counter
  const [streakCount, setStreakCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('serenity_streak');
      if (saved) return Number(saved);
    } catch (e) {}
    return 3; // Default starting streak for motivation
  });

  // Save prefs when updated
  const handleSavePrefs = (newPrefs: Partial<UserPreferences>) => {
    setUserPrefs((prev) => {
      const updated = { ...prev, ...newPrefs };
      try {
        localStorage.setItem('serenity_user_prefs', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleUpdateMood = (mood: string) => {
    handleSavePrefs({ currentMood: mood });
  };

  const handleIncrementStreak = () => {
    setStreakCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem('serenity_streak', String(next));
      } catch (e) {}
      return next;
    });
  };

  // Open onboarding modal automatically on first visit
  useEffect(() => {
    if (!userPrefs.hasOnboarded) {
      setIsOnboardingOpen(true);
    }
  }, [userPrefs.hasOnboarded]);

  return (
    <div className="min-h-screen bg-[#e4e9ed] text-[#1e2a22] font-sans flex flex-col selection:bg-[#cee9d5] relative overflow-x-hidden">

      {/* Header Navigation Bar */}
      <HeaderNavigation
        currentView={currentView}
        setCurrentView={setCurrentView}
        userPrefs={userPrefs}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        streakCount={streakCount}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'center' && (
          <FindYourCenterView
            userPrefs={userPrefs}
            onUpdateMood={handleUpdateMood}
            onIncrementStreak={handleIncrementStreak}
          />
        )}

        {currentView === 'sanctuary' && <ThoughtSanctuaryView />}

        {currentView === 'zen' && <ZenInteractionsView />}

        {currentView === 'sonic' && <SonicSanctuaryView />}
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-[#dce2e8]/80 backdrop-blur-md border-t border-white/80 py-8 text-xs text-[#526b5c]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-xl text-[#3d5e49]">spa</span>
            <span className="font-serif-display font-bold text-sm text-[#1e2a22]">
              Zen-G
            </span>
            <span className="font-medium">— Sanctuary for Mindful Equilibrium</span>
          </div>

          <p className="text-center sm:text-right italic font-serif-display text-[#5e6b62] font-medium">
            "Peace comes from within. Do not seek it without."
          </p>
        </div>
      </footer>

      {/* Onboarding Preferences Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        userPrefs={userPrefs}
        onSavePrefs={handleSavePrefs}
      />

      {/* User Login & Authentication Demo Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

    </div>
  );
}

export default App;

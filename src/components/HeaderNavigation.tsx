import React from 'react';
import { ViewMode, UserPreferences, UserProfile } from '../types';
import { 
  Wind, 
  Sparkles, 
  Headphones, 
  Waves, 
  SlidersHorizontal, 
  Smile, 
  Zap,
  User,
  LogIn
} from 'lucide-react';

interface HeaderNavigationProps {
  currentView: ViewMode;
  setCurrentView: (view: ViewMode) => void;
  userPrefs: UserPreferences;
  onOpenOnboarding: () => void;
  streakCount: number;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
}

export const HeaderNavigation: React.FC<HeaderNavigationProps> = ({
  currentView,
  setCurrentView,
  userPrefs,
  onOpenOnboarding,
  streakCount,
  currentUser,
  onOpenAuth,
}) => {
  const navItems: { id: ViewMode; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'center', label: 'Find Your Center', icon: <Wind className="w-4 h-4" />, desc: 'Breathing & Voice AI' },
    { id: 'sanctuary', label: 'Thought Sanctuary', icon: <Sparkles className="w-4 h-4" />, desc: 'Release & Reflect' },
    { id: 'zen', label: 'Zen Garden', icon: <Waves className="w-4 h-4" />, desc: 'Pebbles & Sand Raking' },
    { id: 'sonic', label: 'Sonic Haven', icon: <Headphones className="w-4 h-4" />, desc: 'Ambient Soundscapes' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#e4e9ed]/70 backdrop-blur-2xl border-b border-white/70 shadow-lg shadow-slate-300/30 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand & Logo */}
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setCurrentView('center')}>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#e0f2e5] to-[#3d5e49] flex items-center justify-center text-white shadow-[4px_4px_12px_rgba(160,175,190,0.6),-4px_-4px_12px_rgba(255,255,255,0.9),inset_0px_1px_2px_rgba(255,255,255,0.8)] border border-white/80 group-hover:scale-105 transition-all duration-300">
              <span className="material-symbols-outlined text-2xl drop-shadow-sm">spa</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-serif-display font-bold text-xl text-[#1e2a22] tracking-tight drop-shadow-xs">
                  Zen-G
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-[#cee9d5] to-[#b3dbc0] text-[#2c4735] shadow-[inset_1px_1px_2px_rgba(255,255,255,0.9),2px_2px_5px_rgba(0,0,0,0.05)] border border-white/60">
                  Mindful AI
                </span>
              </div>
              <p className="text-xs text-[#526b5c] font-medium hidden sm:block">
                Sanctuary for Mindful Equilibrium
              </p>
            </div>
          </div>

          {/* Desktop Navigation Dock */}
          <nav className="hidden lg:flex items-center space-x-1.5 spatial-dock p-1.5 shadow-[0_6px_20px_rgba(0,0,0,0.05)] border border-white/90">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all duration-300 relative ${
                    isActive
                      ? 'skeuo-btn text-white shadow-[0_6px_20px_rgba(61,94,73,0.35)] scale-105'
                      : 'text-[#334237] hover:bg-white/60 hover:scale-102'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center space-x-2.5">
            {/* Mindful Streak Badge */}
            <div className="hidden sm:flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#cee9d5]/90 to-[#bde2c6]/90 text-[#253f2e] shadow-[3px_3px_8px_rgba(160,175,190,0.5),-3px_-3px_8px_rgba(255,255,255,0.9)] border border-white/80 text-xs font-bold">
              <Zap className="w-3.5 h-3.5 fill-[#3d5e49] text-[#3d5e49]" />
              <span>{streakCount} Day Streak</span>
            </div>

            {/* Profile / Preferences Trigger */}
            <button
              onClick={onOpenOnboarding}
              className="skeuo-btn-secondary flex items-center space-x-2 px-3.5 py-2 rounded-xl text-[#2b3a30] transition-all"
              title="Personalize Preferences"
            >
              <Smile className="w-4 h-4 text-[#3d5e49]" />
              <span className="text-xs font-bold hidden md:inline">
                {userPrefs.currentMood || 'Mood'}
              </span>
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#5e6b62]" />
            </button>

            {/* User Login / Account Profile Trigger */}
            <button
              onClick={onOpenAuth}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl transition-all font-bold text-xs ${
                currentUser
                  ? 'skeuo-btn-secondary border-2 border-[#3d5e49]/40 text-[#1e2a22]'
                  : 'skeuo-btn text-white shadow-md'
              }`}
              title={currentUser ? `Logged in as ${currentUser.name}` : 'Sign In / Register'}
            >
              {currentUser ? (
                <>
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="w-5 h-5 rounded-full object-cover border border-white"
                  />
                  <span className="hidden sm:inline font-bold truncate max-w-[90px]">
                    {currentUser.name.split(' ')[0]}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-white" />
                  <span>Log In Demo</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile View Selector */}
        <div className="lg:hidden flex overflow-x-auto space-x-2 py-3 border-t border-white/50 no-scrollbar">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'skeuo-btn text-white'
                    : 'skeuo-btn-secondary text-[#2b3a30]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};

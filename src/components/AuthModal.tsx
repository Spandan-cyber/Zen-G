import React, { useState } from 'react';
import { UserProfile } from '../types';
import { MindfulnessProgressChart } from './MindfulnessProgressChart';
import { 
  X, 
  Sparkles, 
  Lock, 
  Mail, 
  User, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2,
  LogIn,
  UserPlus,
  KeyRound
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onLogin: (user: UserProfile) => void;
  onLogout: () => void;
}

const DEMO_ACCOUNTS: UserProfile[] = [
  {
    id: 'usr_alex',
    name: 'Alex Rivera',
    email: 'alex.rivera@zen-g.app',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    memberTier: 'Sanctuary Pro',
    joinedDate: 'Member since Jan 2026',
  },
  {
    id: 'usr_elena',
    name: 'Elena Rostova',
    email: 'elena.rostova@zen-g.app',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    memberTier: 'Zen Explorer',
    joinedDate: 'Member since March 2026',
  },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogin,
  onLogout,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleCustomAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const newUser: UserProfile = {
        id: `usr_${Date.now()}`,
        name: name.trim() || email.split('@')[0] || 'Zen Traveler',
        email: email.trim(),
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
        memberTier: mode === 'signup' ? 'Sanctuary Pro' : 'Zen Explorer',
        joinedDate: 'Member since Today',
      };
      onLogin(newUser);
      setSuccessMsg(`Welcome, ${newUser.name}!`);
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 1200);
    }, 600);
  };

  const handleQuickDemoLogin = (demoUser: UserProfile) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin(demoUser);
      setSuccessMsg(`Logged in as ${demoUser.name}!`);
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 1000);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fadeIn">
      <div className={`relative w-full ${currentUser ? 'max-w-xl' : 'max-w-md'} spatial-panel p-6 sm:p-8 overflow-hidden border border-white/90 shadow-2xl transition-all duration-300`}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full skeuo-btn-secondary text-[#334237]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Logged In View */}
        {currentUser ? (
          <div className="space-y-5 animate-fadeIn py-1">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
              <div className="relative shrink-0">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-xl"
                />
                <span className="absolute bottom-0 right-0 p-1 bg-[#3d5e49] text-white rounded-full shadow-md">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="flex-1">
                <h2 className="font-serif-display font-bold text-2xl text-[#1e2a22]">
                  {currentUser.name}
                </h2>
                <p className="text-xs text-[#526b5c] font-semibold">{currentUser.email}</p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-[#cee9d5] text-[#2c4735] text-[11px] font-bold border border-white/80">
                    <Sparkles className="w-3 h-3" />
                    <span>{currentUser.memberTier}</span>
                  </span>
                  <span className="text-[11px] text-[#5e6b62] font-semibold">
                    {currentUser.joinedDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Mindfulness Progress Recharts Waterflow Chart */}
            <MindfulnessProgressChart />

            <div className="flex gap-3 pt-1">
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-2xl skeuo-btn-secondary text-[#334237] text-xs font-bold"
              >
                Close Profile
              </button>
              <button
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="flex-1 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-all"
              >
                Log Out
              </button>
            </div>
          </div>
        ) : (
          /* Sign In / Sign Up Form */
          <div>
            {/* Header branding */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl skeuo-btn text-white mb-3 shadow-lg">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <h2 className="font-serif-display font-bold text-2xl text-[#1e2a22]">
                Sanctuary Login Demo
              </h2>
              <p className="text-xs text-[#526b5c] font-semibold mt-1">
                Sync your mindful streak and personal preferences
              </p>
            </div>

            {/* Success banner */}
            {successMsg && (
              <div className="mb-4 p-3.5 rounded-2xl bg-[#cee9d5] border border-[#3d5e49]/40 text-[#2c4735] text-xs font-bold flex items-center justify-center space-x-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-[#3d5e49]" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Mode Switcher Tabs */}
            <div className="flex skeuo-inset p-1.5 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'signin' ? 'skeuo-btn text-white' : 'text-[#5e6b62] hover:text-[#1e2a22]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'signup' ? 'skeuo-btn text-white' : 'text-[#5e6b62] hover:text-[#1e2a22]'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Quick Demo Accounts 1-Click Login */}
            <div className="mb-6 p-3.5 rounded-2xl skeuo-inset border border-white/80">
              <p className="text-[11px] font-bold text-[#5e6b62] uppercase tracking-wider mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#3d5e49]" />
                <span>Quick Demo Accounts (1-Click)</span>
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleQuickDemoLogin(acc)}
                    className="flex items-center space-x-2.5 p-2 rounded-xl skeuo-btn-secondary hover:scale-[1.02] text-left transition-all"
                  >
                    <img
                      src={acc.avatarUrl}
                      alt={acc.name}
                      className="w-8 h-8 rounded-full object-cover border border-white shrink-0"
                    />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-[#1e2a22] truncate">{acc.name}</p>
                      <p className="text-[10px] text-[#526b5c] font-medium truncate">{acc.memberTier}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleCustomAuth} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-bold text-[#5e6b62] uppercase tracking-wider mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#5e6b62] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      placeholder="e.g. Maya Lin"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl skeuo-inset text-xs font-medium text-[#1e2a22] placeholder-[#78887e] focus:outline-none focus:ring-2 focus:ring-[#3d5e49]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-[#5e6b62] uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5e6b62] absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl skeuo-inset text-xs font-medium text-[#1e2a22] placeholder-[#78887e] focus:outline-none focus:ring-2 focus:ring-[#3d5e49]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#5e6b62] uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#5e6b62] absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl skeuo-inset text-xs font-medium text-[#1e2a22] placeholder-[#78887e] focus:outline-none focus:ring-2 focus:ring-[#3d5e49]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 flex items-center justify-center space-x-2 py-3.5 px-4 rounded-2xl skeuo-btn text-white font-bold text-xs sm:text-sm disabled:opacity-50 transition-all shadow-md"
              >
                {isLoading ? (
                  <span>Authenticating...</span>
                ) : mode === 'signin' ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In to Sanctuary</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Sanctuary Account</span>
                  </>
                )}
              </button>
            </form>

            <p className="text-[11px] text-center text-[#5e6b62] font-medium mt-4">
              Demo Authentication • Data remains local in browser state
            </p>
          </div>
        )}

      </div>
    </div>
  );
};

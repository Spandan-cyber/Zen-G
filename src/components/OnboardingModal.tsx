import React, { useState } from 'react';
import { UserPreferences } from '../types';
import { Sparkles, Check, ArrowRight, X, Heart } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userPrefs: UserPreferences;
  onSavePrefs: (newPrefs: Partial<UserPreferences>) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  userPrefs,
  onSavePrefs,
}) => {
  const [step, setStep] = useState<number>(1);
  const [ageRange, setAgeRange] = useState<string>(userPrefs.ageRange || '25-34');
  const [selectedGoals, setSelectedGoals] = useState<string[]>(
    userPrefs.goals.length > 0
      ? userPrefs.goals
      : ['Ease Anxiety', 'Better Sleep', 'Mindfulness']
  );
  const [currentMood, setCurrentMood] = useState<string>(
    userPrefs.currentMood || 'Anxious'
  );

  if (!isOpen) return null;

  const ageOptions = ['18-24', '25-34', '35-44', '45-54', '55+'];
  const goalOptions = [
    { id: 'Better Sleep', label: 'Better Sleep', desc: 'Wind down and improve sleep quality' },
    { id: 'Ease Anxiety', label: 'Ease Anxiety', desc: 'Calm racing thoughts and nervous tension' },
    { id: 'Improve Focus', label: 'Improve Focus', desc: 'Clear mental noise and increase clarity' },
    { id: 'Mindfulness', label: 'Mindfulness', desc: 'Practice presence and intentional living' },
    { id: 'Manage Stress', label: 'Manage Stress', desc: 'Find balance amidst daily demands' },
  ];

  const moodOptions = [
    { id: 'Anxious', label: 'Anxious', emoji: '🌊' },
    { id: 'Overwhelmed', label: 'Overwhelmed', emoji: '☁️' },
    { id: 'Tired', label: 'Tired', emoji: '🌙' },
    { id: 'Unfocused', label: 'Unfocused', emoji: '🍃' },
    { id: 'Seeking Peace', label: 'Seeking Peace', emoji: '✨' },
  ];

  const toggleGoal = (goalId: string) => {
    if (selectedGoals.includes(goalId)) {
      setSelectedGoals(selectedGoals.filter((g) => g !== goalId));
    } else {
      setSelectedGoals([...selectedGoals, goalId]);
    }
  };

  const handleFinish = () => {
    onSavePrefs({
      ageRange,
      goals: selectedGoals,
      currentMood,
      hasOnboarded: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg skeuo-card overflow-hidden p-6 sm:p-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full skeuo-btn-secondary text-[#334237]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl skeuo-btn text-white mb-3">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 className="font-serif-display font-bold text-2xl text-[#1e2a22]">
            {step === 1 ? 'Begin Your Journey' : 'Personalize Your Space'}
          </h2>
          <p className="text-xs text-[#526b5c] font-bold mt-1">
            {step === 1 ? 'Step 1 of 2 • Basic Overview' : 'Step 2 of 2 • Mindful Focus'}
          </p>
        </div>

        {/* Step 1: Age & Current Mood */}
        {step === 1 && (
          <div className="space-y-6">
            {/* Age Range */}
            <div>
              <label className="block text-xs font-bold text-[#5e6b62] uppercase tracking-wider mb-2">
                What is your age?
              </label>
              <div className="grid grid-cols-5 gap-2">
                {ageOptions.map((age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setAgeRange(age)}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                      ageRange === age
                        ? 'skeuo-btn text-white'
                        : 'skeuo-btn-secondary text-[#334237]'
                    }`}
                  >
                    {age}
                  </button>
                ))}
              </div>
            </div>

            {/* Current Mood */}
            <div>
              <label className="block text-xs font-bold text-[#5e6b62] uppercase tracking-wider mb-2">
                How are you feeling right now?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {moodOptions.map((m) => {
                  const isSelected = currentMood === m.label;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCurrentMood(m.label)}
                      className={`flex items-center space-x-2 px-3 py-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                        isSelected
                          ? 'skeuo-btn text-white'
                          : 'skeuo-btn-secondary text-[#334237]'
                      }`}
                    >
                      <span className="text-base">{m.emoji}</span>
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full flex items-center justify-center space-x-2 py-3.5 px-4 rounded-2xl skeuo-btn text-white font-bold text-sm transition-all"
            >
              <span>Next: Wellness Goals</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Wellness Goals */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-[#5e6b62] uppercase tracking-wider mb-2">
                What brings you to Zen-G today?
              </label>
              <p className="text-xs text-[#526b5c] font-medium mb-3">Select all that apply to tailor your experience.</p>
              
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {goalOptions.map((g) => {
                  const isChecked = selectedGoals.includes(g.id);
                  return (
                    <div
                      key={g.id}
                      onClick={() => toggleGoal(g.id)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition-all ${
                        isChecked
                          ? 'liquid-glass border border-[#3d5e49]/50 shadow-md'
                          : 'skeuo-btn-secondary text-[#334237]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                            isChecked
                              ? 'bg-[#3d5e49] border-[#3d5e49] text-white'
                              : 'bg-white border-[#aab5ad]'
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#1e2a22]">{g.label}</p>
                          <p className="text-[11px] text-[#526b5c] font-medium">{g.desc}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 py-3 px-4 rounded-2xl skeuo-btn-secondary text-[#334237] font-bold text-xs"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="w-2/3 flex items-center justify-center space-x-2 py-3 px-4 rounded-2xl skeuo-btn text-white font-bold text-xs transition-all"
              >
                <Heart className="w-4 h-4 text-[#cee9d5]" />
                <span>Enter Sanctuary</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { ThoughtEntry } from '../types';
import { useSpatialTilt } from '../hooks/useSpatialTilt';
import { 
  Feather, 
  Sparkles, 
  Heart, 
  Send, 
  Tag, 
  Filter, 
  Compass, 
  CheckCircle2, 
  Loader2,
  Wind,
  ShieldCheck,
  EyeOff
} from 'lucide-react';

export const ThoughtSanctuaryView: React.FC = () => {
  const leftSpatial = useSpatialTilt({ maxRotation: 5, perspective: 1200 });
  const rightSpatial = useSpatialTilt({ maxRotation: 5, perspective: 1200 });
  const [thoughtInput, setThoughtInput] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('Overthinking');
  const [filterTag, setFilterTag] = useState<string>('All');
  const [isReleasing, setIsReleasing] = useState<boolean>(false);
  const [lastEcho, setLastEcho] = useState<string | null>(null);

  // Pre-seeded community thoughts for an active, serene feel
  const [thoughts, setThoughts] = useState<ThoughtEntry[]>([
    {
      id: 'seed-1',
      content: 'I keep worrying about things outside my control today. Reminding myself to breathe and let the future happen when it arrives.',
      tags: ['Overthinking', 'Anxiety'],
      timestamp: '10 mins ago',
      resonates: 14,
      userResonated: false,
      aiEcho: 'It takes courage to hold space for uncertainty. You are doing enough right now.',
    },
    {
      id: 'seed-2',
      content: 'Grateful for a warm cup of tea and the quiet morning rain against my window.',
      tags: ['Gratitude', 'Peace'],
      timestamp: '32 mins ago',
      resonates: 29,
      userResonated: true,
      aiEcho: 'Simple warmth is often the deepest anchor for our spirit.',
    },
    {
      id: 'seed-3',
      content: 'Feeling disconnected from my work goals. Taking a pause to realign without harsh self-judgment.',
      tags: ['Work', 'Self-Compassion'],
      timestamp: '1 hour ago',
      resonates: 8,
      userResonated: false,
      aiEcho: 'Pausing is not giving up; it is giving yourself permission to recover.',
    },
  ]);

  const tagOptions = ['Overthinking', 'Anxiety', 'Gratitude', 'Peace', 'Work', 'Relationships', 'Self-Compassion'];

  const handleReleaseThought = async () => {
    if (!thoughtInput.trim()) return;
    setIsReleasing(true);

    try {
      const res = await fetch('/api/gemini/thought-reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          thoughtText: thoughtInput,
          tags: [selectedTag],
        }),
      });
      const data = await res.json();
      const echo = data.reflection || 'Your thought has been gently placed into the sanctuary river.';

      const newEntry: ThoughtEntry = {
        id: Date.now().toString(),
        content: thoughtInput,
        tags: [selectedTag],
        timestamp: 'Just now',
        resonates: 1,
        userResonated: true,
        aiEcho: echo,
      };

      setThoughts([newEntry, ...thoughts]);
      setLastEcho(echo);
      setThoughtInput('');
    } catch (err) {
      const fallbackEntry: ThoughtEntry = {
        id: Date.now().toString(),
        content: thoughtInput,
        tags: [selectedTag],
        timestamp: 'Just now',
        resonates: 1,
        userResonated: true,
        aiEcho: 'You have given form to your thought and set it free. Take a gentle breath.',
      };
      setThoughts([fallbackEntry, ...thoughts]);
      setLastEcho(fallbackEntry.aiEcho || null);
      setThoughtInput('');
    } finally {
      setIsReleasing(false);
    }
  };

  const toggleResonate = (id: string) => {
    setThoughts((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const isRes = !t.userResonated;
          return {
            ...t,
            userResonated: isRes,
            resonates: isRes ? t.resonates + 1 : t.resonates - 1,
          };
        }
        return t;
      })
    );
  };

  const filteredThoughts = filterTag === 'All' 
    ? thoughts 
    : thoughts.filter((t) => t.tags.includes(filterTag));

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Banner */}
      <div className="skeuo-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div>
          <div className="flex items-center space-x-2 text-[#3d5e49] font-bold text-xs tracking-wider uppercase mb-1">
            <Feather className="w-4 h-4 text-[#3d5e49]" />
            <span>Anonymous Release & Community Echo</span>
          </div>
          <h1 className="font-serif-display font-bold text-2xl sm:text-3xl text-[#1e2a22]">
            Thought Sanctuary
          </h1>
          <p className="text-xs sm:text-sm text-[#526b5c] font-medium max-w-xl mt-1 leading-relaxed">
            Unburden your mind. Write down thoughts, anxieties, or gratitude to set them floating away, receiving an empathetic reflection.
          </p>
        </div>

        {/* Security / Anonymity Badge */}
        <div className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl skeuo-btn-secondary text-xs font-bold text-[#2b3a30]">
          <EyeOff className="w-4 h-4 text-[#3d5e49]" />
          <span>100% Anonymous & Private</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: Thought Release Input Box */}
        <div className="lg:col-span-5 space-y-6">
          <div 
            ref={leftSpatial.cardRef}
            style={leftSpatial.style}
            {...leftSpatial.bind}
            className="spatial-panel p-6 sm:p-8"
          >
            <h2 className="font-serif-display font-bold text-xl text-[#1e2a22] mb-2 flex items-center gap-2">
              <Wind className="w-5 h-5 text-[#3d5e49]" />
              Release a Thought
            </h2>
            <p className="text-xs text-[#526b5c] font-medium mb-4">
              What heavy thought, emotion, or gratitude would you like to unburden?
            </p>

            <textarea
              value={thoughtInput}
              onChange={(e) => setThoughtInput(e.target.value)}
              placeholder="Write freely... e.g., 'I am worried about my presentation tomorrow' or 'Grateful for quiet time'..."
              rows={5}
              className="w-full skeuo-inset rounded-2xl p-4 text-xs sm:text-sm text-[#1e2a22] font-medium placeholder-[#78887e] focus:outline-none focus:ring-2 focus:ring-[#3d5e49] transition-all resize-none"
            />

            {/* Tag Selection */}
            <div className="mt-4">
              <label className="block text-[11px] font-bold text-[#5e6b62] uppercase tracking-wider mb-2">
                Categorize Intention
              </label>
              <div className="flex flex-wrap gap-1.5">
                {tagOptions.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                      selectedTag === tag
                        ? 'skeuo-btn text-white'
                        : 'skeuo-btn-secondary text-[#334237]'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleReleaseThought}
              disabled={!thoughtInput.trim() || isReleasing}
              className="w-full mt-6 flex items-center justify-center space-x-2 py-3.5 px-4 rounded-2xl skeuo-btn text-white font-bold text-xs sm:text-sm disabled:opacity-40 transition-all"
            >
              {isReleasing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Floating thought onto the water...</span>
                </>
              ) : (
                <>
                  <Feather className="w-4 h-4" />
                  <span>Release Into Sanctuary</span>
                </>
              )}
            </button>

            {/* AI Echo Banner */}
            {lastEcho && (
              <div className="mt-6 p-4 rounded-2xl liquid-glass border border-[#3d5e49]/30 animate-fadeIn">
                <div className="flex items-start space-x-3">
                  <Sparkles className="w-5 h-5 text-[#3d5e49] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-[#1e2a22]">Empathetic Sanctuary Reflection</p>
                    <p className="text-xs text-[#2c4735] mt-1 font-serif-display leading-relaxed italic font-medium">
                      "{lastEcho}"
                    </p>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Right Col: Shared Sanctuary Stream & Community Resonances */}
        <div className="lg:col-span-7 space-y-6">
          <div 
            ref={rightSpatial.cardRef}
            style={rightSpatial.style}
            {...rightSpatial.bind}
            className="spatial-panel p-6 sm:p-8"
          >
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/60 gap-4">
              <div>
                <h3 className="font-serif-display font-bold text-xl text-[#1e2a22]">
                  Resonant Stream
                </h3>
                <p className="text-xs text-[#526b5c] font-medium">
                  Silent warmth shared by fellow mindfarers
                </p>
              </div>

              {/* Tag Filter */}
              <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
                <span className="text-[11px] font-bold text-[#5e6b62] uppercase tracking-wider mr-1">
                  Filter:
                </span>
                {['All', 'Overthinking', 'Anxiety', 'Gratitude', 'Peace'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilterTag(f)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      filterTag === f
                        ? 'skeuo-btn text-white'
                        : 'skeuo-btn-secondary text-[#334237]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Stream List */}
            <div className="mt-6 space-y-4 max-h-[500px] overflow-y-auto pr-2 no-scrollbar">
              {filteredThoughts.map((item) => (
                <div
                  key={item.id}
                  className="liquid-glass border border-white/80 rounded-2xl p-5 space-y-3 shadow-sm hover:shadow-md transition-all"
                >
                  <p className="font-serif-display text-sm text-[#1e2a22] font-medium leading-relaxed">
                    "{item.content}"
                  </p>

                  {/* AI Compassionate Echo */}
                  {item.aiEcho && (
                    <div className="liquid-glass p-3 rounded-xl border border-[#3d5e49]/30 text-xs text-[#2c4735] italic font-serif-display font-medium">
                      <span className="font-bold non-italic text-[#1e2a22] block text-[10px] uppercase tracking-wider mb-0.5">
                        Sanctuary Echo:
                      </span>
                      "{item.aiEcho}"
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-white/60">
                    <div className="flex items-center space-x-2">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-0.5 rounded-lg bg-[#cee9d5] text-[#2c4735] text-[10px] font-bold border border-white/80"
                        >
                          #{t}
                        </span>
                      ))}
                      <span className="text-[11px] text-[#5e6b62] font-medium">• {item.timestamp}</span>
                    </div>

                    <button
                      onClick={() => toggleResonate(item.id)}
                      className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        item.userResonated
                          ? 'bg-rose-100 text-rose-800 border border-rose-300 shadow-inner'
                          : 'skeuo-btn-secondary text-[#334237]'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          item.userResonated ? 'fill-rose-600 text-rose-600' : 'text-[#5e6b62]'
                        }`}
                      />
                      <span>Resonate ({item.resonates})</span>
                    </button>
                  </div>

                </div>
              ))}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

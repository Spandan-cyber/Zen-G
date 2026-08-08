import React, { useState, useRef, useEffect } from 'react';
import { useSpatialTilt } from '../hooks/useSpatialTilt';
import { 
  Waves, 
  RotateCcw, 
  Sparkles, 
  Layers, 
  Palette, 
  Volume2, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface Pebble {
  id: string;
  name: string;
  size: number; // width in px
  color: string;
  weightLabel: string;
}

export const ZenInteractionsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pebbles' | 'sand' | 'ripples'>('pebbles');
  const mainSpatial = useSpatialTilt({ maxRotation: 4, perspective: 1200 });

  // Zen Pebble Stacking state
  const availablePebbles: Pebble[] = [
    { id: 'p1', name: 'Basalt Anchor', size: 180, color: 'bg-slate-700', weightLabel: 'Heavy Base' },
    { id: 'p2', name: 'River Granite', size: 140, color: 'bg-stone-600', weightLabel: 'Medium Core' },
    { id: 'p3', name: 'Smooth Slate', size: 110, color: 'bg-zinc-600', weightLabel: 'Balanced Middle' },
    { id: 'p4', name: 'Quartz Top', size: 80, color: 'bg-emerald-800', weightLabel: 'Light Peak' },
    { id: 'p5', name: 'Zen Pinnacle', size: 50, color: 'bg-[#496251]', weightLabel: 'Crown Gem' },
  ];

  const [stackedPebbles, setStackedPebbles] = useState<Pebble[]>([]);
  const [isBalanced, setIsBalanced] = useState<boolean>(true);

  const addPebbleToStack = (pebble: Pebble) => {
    if (stackedPebbles.some((p) => p.id === pebble.id)) return;

    // Check balance physics: top pebble shouldn't be larger than bottom pebble
    const lastPebble = stackedPebbles[stackedPebbles.length - 1];
    let balanced = true;
    if (lastPebble && pebble.size > lastPebble.size) {
      balanced = false;
    }

    setStackedPebbles((prev) => [...prev, pebble]);
    setIsBalanced(isBalanced && balanced);
    playSoftTone(balanced ? 300 + stackedPebbles.length * 80 : 150);
  };

  const resetStack = () => {
    setStackedPebbles([]);
    setIsBalanced(true);
  };

  // Sand Garden Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawingSand, setIsDrawingSand] = useState<boolean>(false);
  const [rakeStyle, setRakeStyle] = useState<'wave' | 'comb' | 'dots'>('comb');

  useEffect(() => {
    if (activeTab === 'sand') {
      initSandCanvas();
    }
  }, [activeTab]);

  const initSandCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.parentElement?.clientWidth || 600;
    canvas.height = 360;

    // Background sand texture
    ctx.fillStyle = '#efeeeb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle sand grain effect
    ctx.fillStyle = 'rgba(194, 200, 193, 0.3)';
    for (let i = 0; i < 400; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      ctx.fillRect(x, y, 2, 2);
    }
  };

  const handleSandMouseDown = () => setIsDrawingSand(true);
  const handleSandMouseUp = () => setIsDrawingSand(false);

  const handleSandMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingSand) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.strokeStyle = '#c2c8c1';
    ctx.lineWidth = rakeStyle === 'wave' ? 6 : 3;
    ctx.lineCap = 'round';

    if (rakeStyle === 'comb') {
      // 3 parallel rake teeth
      for (let offset = -8; offset <= 8; offset += 8) {
        ctx.beginPath();
        ctx.arc(x + offset, y, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#a3aaa1';
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(194, 200, 193, 0.4)';
      ctx.fill();
    }
  };

  // Water Lake Ripples state
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleLakeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newRipple = { id: Date.now(), x, y };
    setRipples((prev) => [...prev.slice(-10), newRipple]);
    playSoftTone(400);
  };

  // Audio tone helper
  const playSoftTone = (freq: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {}
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Banner */}
      <div className="skeuo-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div>
          <div className="flex items-center space-x-2 text-[#3d5e49] font-bold text-xs tracking-wider uppercase mb-1">
            <Waves className="w-4 h-4 text-[#3d5e49]" />
            <span>Interactive Tactile Mindfulness</span>
          </div>
          <h1 className="font-serif-display font-bold text-2xl sm:text-3xl text-[#1e2a22]">
            Zen Garden
          </h1>
          <p className="text-xs sm:text-sm text-[#526b5c] font-medium max-w-xl mt-1 leading-relaxed">
            Cultivate presence through physical balance, sand raking art, and quiet water ripples.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex skeuo-inset p-1.5 rounded-2xl shadow-inner">
          {[
            { id: 'pebbles', label: 'Pebble Stacking', icon: <Layers className="w-3.5 h-3.5" /> },
            { id: 'sand', label: 'Sand Raking', icon: <Palette className="w-3.5 h-3.5" /> },
            { id: 'ripples', label: 'Ripple Lake', icon: <Waves className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'skeuo-btn text-white'
                  : 'text-[#5e6b62] hover:text-[#1e2a22]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Canvas Area */}
      <div 
        ref={mainSpatial.cardRef}
        style={mainSpatial.style}
        {...mainSpatial.bind}
        className="spatial-panel p-6 sm:p-8"
      >
        
        {/* TAB 1: Pebble Stacking */}
        {activeTab === 'pebbles' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif-display font-bold text-xl text-[#1e2a22]">
                  Pebble Balance Stacking
                </h2>
                <p className="text-xs text-[#526b5c] font-medium">
                  Tap stones in order from largest base to smallest peak to maintain equilibrium.
                </p>
              </div>

              <button
                onClick={resetStack}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl skeuo-btn-secondary text-xs font-bold text-[#2b3a30] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#3d5e49]" />
                <span>Reset Tower</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              
              {/* Left: Pebble Selection Deck */}
              <div className="md:col-span-5 space-y-3">
                <p className="text-xs font-bold text-[#5e6b62] uppercase tracking-wider mb-2">
                  Available River Stones
                </p>
                {availablePebbles.map((pebble) => {
                  const isStacked = stackedPebbles.some((p) => p.id === pebble.id);
                  return (
                    <button
                      key={pebble.id}
                      onClick={() => addPebbleToStack(pebble)}
                      disabled={isStacked}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl text-left transition-all ${
                        isStacked
                          ? 'opacity-40 skeuo-inset cursor-not-allowed'
                          : 'skeuo-btn-secondary text-[#2b3a30] hover:scale-[1.01]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`h-6 rounded-full ${pebble.color} shadow-md border border-white/50 transition-transform hover:scale-105`}
                          style={{ width: `${pebble.size / 2.5}px` }}
                        />
                        <span className="text-xs font-bold text-[#1e2a22]">{pebble.name}</span>
                      </div>
                      <span className="text-[11px] text-[#526b5c] font-semibold">{pebble.weightLabel}</span>
                    </button>
                  );
                })}
              </div>

              {/* Right: Stack Tower Display */}
              <div className="md:col-span-7 skeuo-inset rounded-3xl p-8 min-h-[340px] flex flex-col items-center justify-end relative overflow-hidden border border-white/80">
                
                {/* Status Indicator */}
                <div className="absolute top-4 left-4 flex items-center space-x-2 liquid-glass px-3.5 py-1.5 rounded-xl text-xs font-bold border border-white/80">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      stackedPebbles.length === 0
                        ? 'bg-slate-400'
                        : isBalanced
                        ? 'bg-emerald-500 animate-pulse'
                        : 'bg-amber-500'
                    }`}
                  />
                  <span className="text-[#1e2a22]">
                    {stackedPebbles.length === 0
                      ? 'Empty Pedestal'
                      : isBalanced
                      ? `In Harmony (${stackedPebbles.length}/5)`
                      : 'Unbalanced Weight'}
                  </span>
                </div>

                {/* Pedestal Base */}
                <div className="w-56 h-5 bg-[#aab5ad] rounded-full mb-1 shadow-inner border border-white/50" />

                {/* Stacked Stones */}
                <div className="flex flex-col-reverse items-center space-y-1 space-y-reverse transition-all">
                  {stackedPebbles.map((pebble, idx) => (
                    <div
                      key={pebble.id}
                      className={`h-11 rounded-3xl shadow-xl border border-white/40 transition-all duration-500 flex items-center justify-center ${
                        pebble.color
                      } ${!isBalanced && idx === stackedPebbles.length - 1 ? 'rotate-6' : ''}`}
                      style={{ width: `${pebble.size}px` }}
                    >
                      <span className="text-[10px] text-white font-bold uppercase tracking-wider drop-shadow-xs">
                        {pebble.name}
                      </span>
                    </div>
                  ))}
                </div>

                {stackedPebbles.length === 5 && isBalanced && (
                  <div className="mt-6 p-3 rounded-2xl liquid-glass border border-[#3d5e49]/40 text-xs text-[#2c4735] font-bold text-center animate-fadeIn shadow-md">
                    ✨ Perfect Mindful Equilibrium Achieved!
                  </div>
                )}

              </div>

            </div>
          </div>
        )}

        {/* TAB 2: Sand Raking */}
        {activeTab === 'sand' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif-display font-bold text-xl text-[#1e2a22]">
                  Interactive Sand Raking
                </h2>
                <p className="text-xs text-[#526b5c] font-medium">
                  Drag your pointer gently across the sand canvas to draw calming patterns.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <div className="flex skeuo-inset p-1 rounded-xl">
                  {(['comb', 'wave'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setRakeStyle(s)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                        rakeStyle === s
                          ? 'skeuo-btn text-white'
                          : 'text-[#5e6b62] hover:text-[#1e2a22]'
                      }`}
                    >
                      {s} Rake
                    </button>
                  ))}
                </div>

                <button
                  onClick={initSandCanvas}
                  className="px-3.5 py-2 rounded-xl skeuo-btn-secondary text-xs font-bold text-[#2b3a30]"
                >
                  Smooth Sand
                </button>
              </div>
            </div>

            <div className="skeuo-inset rounded-3xl overflow-hidden cursor-crosshair border border-white/80">
              <canvas
                ref={canvasRef}
                onMouseDown={handleSandMouseDown}
                onMouseUp={handleSandMouseUp}
                onMouseMove={handleSandMouseMove}
                className="w-full bg-[#efeeeb] touch-none"
              />
            </div>
          </div>
        )}

        {/* TAB 3: Water Ripple Lake */}
        {activeTab === 'ripples' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif-display font-bold text-xl text-[#1e2a22]">
                Water Ripple Basin
              </h2>
              <p className="text-xs text-[#526b5c] font-medium">
                Tap anywhere on the deep water surface to generate expanding harmonic ripples.
              </p>
            </div>

            <div
              onClick={handleLakeClick}
              className="relative w-full h-[360px] bg-gradient-to-br from-[#3d5060] via-[#2c3d4c] to-[#1e2c38] rounded-3xl overflow-hidden cursor-pointer shadow-2xl border-4 border-white/60 flex items-center justify-center"
            >
              <p className="text-xs font-serif-display text-white/60 pointer-events-none select-none font-medium">
                Tap the liquid water surface...
              </p>

              {ripples.map((r) => (
                <div
                  key={r.id}
                  className="absolute rounded-full border-2 border-emerald-200/80 pointer-events-none animate-ping shadow-[0_0_15px_rgba(167,243,208,0.5)]"
                  style={{
                    left: `${r.x - 40}px`,
                    top: `${r.y - 40}px`,
                    width: '80px',
                    height: '80px',
                    animationDuration: '2.5s',
                  }}
                />
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
};

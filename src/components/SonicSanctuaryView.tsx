import React, { useState, useEffect, useRef } from 'react';
import { useSpatialTilt } from '../hooks/useSpatialTilt';
import { 
  Headphones, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sliders, 
  Clock, 
  Sparkles, 
  CloudRain, 
  Waves, 
  Wind, 
  Music, 
  Radio
} from 'lucide-react';

interface SoundChannel {
  id: string;
  name: string;
  category: string;
  volume: number; // 0 to 100
  icon: React.ReactNode;
}

export const SonicSanctuaryView: React.FC = () => {
  const mixerSpatial = useSpatialTilt({ maxRotation: 5, perspective: 1200 });
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(80);
  const [sleepTimerMins, setSleepTimerMins] = useState<number | null>(null);

  const [channels, setChannels] = useState<SoundChannel[]>([
    { id: 'rain', name: 'Gentle Rain', category: 'Nature', volume: 60, icon: <CloudRain className="w-4 h-4 text-blue-500" /> },
    { id: 'waves', name: 'Ocean Tide', category: 'Nature', volume: 40, icon: <Waves className="w-4 h-4 text-teal-500" /> },
    { id: 'wind', name: 'Forest Breeze', category: 'Nature', volume: 20, icon: <Wind className="w-4 h-4 text-emerald-500" /> },
    { id: 'piano', name: 'Lo-Fi Ambient Piano', category: 'Music', volume: 50, icon: <Music className="w-4 h-4 text-purple-500" /> },
    { id: 'whitenoise', name: 'Calm White Noise', category: 'Noise', volume: 0, icon: <Radio className="w-4 h-4 text-amber-500" /> },
  ]);

  // Web Audio Synth references
  const audioCtxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<{ [key: string]: { gain: GainNode; source?: any } }>({});

  const updateChannelVolume = (id: string, newVol: number) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === id ? { ...c, volume: newVol } : c))
    );

    if (nodesRef.current[id]?.gain && audioCtxRef.current) {
      const targetGain = (newVol / 100) * (masterVolume / 100);
      nodesRef.current[id].gain.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.1);
    }
  };

  const applyPreset = (preset: 'focus' | 'sleep' | 'zen') => {
    if (preset === 'focus') {
      updateChannelVolume('rain', 50);
      updateChannelVolume('waves', 0);
      updateChannelVolume('wind', 20);
      updateChannelVolume('piano', 70);
      updateChannelVolume('whitenoise', 0);
    } else if (preset === 'sleep') {
      updateChannelVolume('rain', 80);
      updateChannelVolume('waves', 60);
      updateChannelVolume('wind', 30);
      updateChannelVolume('piano', 0);
      updateChannelVolume('whitenoise', 20);
    } else if (preset === 'zen') {
      updateChannelVolume('rain', 30);
      updateChannelVolume('waves', 70);
      updateChannelVolume('wind', 40);
      updateChannelVolume('piano', 40);
      updateChannelVolume('whitenoise', 0);
    }
    if (!isPlaying) toggleMasterPlay();
  };

  const toggleMasterPlay = () => {
    if (!isPlaying) {
      initAudioSynths();
      setIsPlaying(true);
    } else {
      stopAudioSynths();
      setIsPlaying(false);
    }
  };

  const initAudioSynths = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // 1. Rain Synthesizer (Filtered White Noise)
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      // Rain Node
      const rainSource = ctx.createBufferSource();
      rainSource.buffer = noiseBuffer;
      rainSource.loop = true;
      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'lowpass';
      rainFilter.frequency.setValueAtTime(1000, ctx.currentTime);
      const rainGain = ctx.createGain();
      const rainVol = (channels.find((c) => c.id === 'rain')?.volume || 0) / 100 * (masterVolume / 100);
      rainGain.gain.setValueAtTime(rainVol, ctx.currentTime);
      rainSource.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(ctx.destination);
      rainSource.start();
      nodesRef.current['rain'] = { gain: rainGain, source: rainSource };

      // 2. Waves Node (LFO modulated filter)
      const waveSource = ctx.createBufferSource();
      waveSource.buffer = noiseBuffer;
      waveSource.loop = true;
      const waveFilter = ctx.createBiquadFilter();
      waveFilter.type = 'lowpass';
      waveFilter.frequency.setValueAtTime(400, ctx.currentTime);
      const waveGain = ctx.createGain();
      const waveVol = (channels.find((c) => c.id === 'waves')?.volume || 0) / 100 * (masterVolume / 100);
      waveGain.gain.setValueAtTime(waveVol, ctx.currentTime);

      waveSource.connect(waveFilter);
      waveFilter.connect(waveGain);
      waveGain.connect(ctx.destination);
      waveSource.start();
      nodesRef.current['waves'] = { gain: waveGain, source: waveSource };

      // 3. Piano Chord Synth (Gentle sine chord loop)
      const pianoGain = ctx.createGain();
      const pianoVol = (channels.find((c) => c.id === 'piano')?.volume || 0) / 100 * (masterVolume / 100);
      pianoGain.gain.setValueAtTime(pianoVol, ctx.currentTime);

      const playChord = () => {
        if (!audioCtxRef.current || !isPlaying) return;
        const freqs = [261.63, 329.63, 392.00, 493.88]; // Cmaj7
        freqs.forEach((f) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          g.gain.setValueAtTime(0.03, ctx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.5);
          osc.connect(g);
          g.connect(pianoGain);
          osc.start();
          osc.stop(ctx.currentTime + 3.5);
        });
      };

      pianoGain.connect(ctx.destination);
      nodesRef.current['piano'] = { gain: pianoGain };
      playChord();
      const chordInterval = setInterval(playChord, 5000);
      (nodesRef.current['piano'] as any).interval = chordInterval;

    } catch (e) {
      console.warn('Web Audio synthesis initialisation interrupted:', e);
    }
  };

  const stopAudioSynths = () => {
    if (nodesRef.current['piano']?.interval) {
      clearInterval((nodesRef.current['piano'] as any).interval);
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    nodesRef.current = {};
  };

  useEffect(() => {
    return () => {
      stopAudioSynths();
    };
  }, []);

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Banner */}
      <div className="skeuo-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div>
          <div className="flex items-center space-x-2 text-[#3d5e49] font-bold text-xs tracking-wider uppercase mb-1">
            <Headphones className="w-4 h-4 text-[#3d5e49]" />
            <span>Multi-Channel Soundscape Synthesizer</span>
          </div>
          <h1 className="font-serif-display font-bold text-2xl sm:text-3xl text-[#1e2a22]">
            Sonic Haven
          </h1>
          <p className="text-xs sm:text-sm text-[#526b5c] font-medium max-w-xl mt-1 leading-relaxed">
            Mix custom organic soundscapes in real-time. Layer nature, lo-fi piano, and white noise for focus or sleep.
          </p>
        </div>

        {/* Master Toggle & Timer */}
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleMasterPlay}
            className={`flex items-center space-x-2 px-5 py-3.5 rounded-2xl font-bold text-xs sm:text-sm transition-all skeuo-btn text-white ${
              isPlaying ? 'bg-gradient-to-r from-[#64597c] to-[#4c4263]' : ''
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause Soundscape</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Play Soundscape</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preset Mixer Buttons */}
      <div className="skeuo-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-serif-display font-bold text-lg text-[#1e2a22]">
            Curated Ambient Presets
          </h3>
          <p className="text-xs text-[#526b5c] font-medium">Instant sound mix for your current mood state</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'focus', label: 'Deep Focus Study' },
            { id: 'sleep', label: 'Night Wind & Rain' },
            { id: 'zen', label: 'Meditative Sanctuary' },
          ].map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset.id as any)}
              className="px-4 py-2 rounded-xl skeuo-btn-secondary text-[#2b3a30] text-xs font-bold transition-all"
            >
              ✨ {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mixer Channel Sliders */}
      <div 
        ref={mixerSpatial.cardRef}
        style={mixerSpatial.style}
        {...mixerSpatial.bind}
        className="spatial-panel p-6 sm:p-8 space-y-6"
      >
        <h3 className="font-serif-display font-bold text-xl text-[#1e2a22] border-b border-white/60 pb-3">
          Organic Channel Mixer
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {channels.map((ch) => (
            <div
              key={ch.id}
              className="liquid-glass border border-white/80 rounded-2xl p-5 space-y-3 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 rounded-xl skeuo-btn-secondary border border-white/80">
                    {ch.icon}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#1e2a22] block">{ch.name}</span>
                    <span className="text-[10px] text-[#5e6b62] uppercase font-bold">{ch.category}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#3d5e49]">{ch.volume}%</span>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                value={ch.volume}
                onChange={(e) => updateChannelVolume(ch.id, Number(e.target.value))}
                className="w-full accent-[#3d5e49] bg-[#dce3de] h-2.5 rounded-lg cursor-pointer shadow-inner"
              />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { Waves, Sparkles, TrendingUp, Calendar } from 'lucide-react';

interface WeeklyData {
  day: string;
  mindfulMinutes: number;
  moodScore: number;
  breathFlow: number;
}

const WEEKLY_PROGRESS_DATA: WeeklyData[] = [
  { day: 'Mon', mindfulMinutes: 15, moodScore: 65, breathFlow: 20 },
  { day: 'Tue', mindfulMinutes: 25, moodScore: 78, breathFlow: 32 },
  { day: 'Wed', mindfulMinutes: 18, moodScore: 70, breathFlow: 25 },
  { day: 'Thu', mindfulMinutes: 35, moodScore: 85, breathFlow: 42 },
  { day: 'Fri', mindfulMinutes: 28, moodScore: 82, breathFlow: 38 },
  { day: 'Sat', mindfulMinutes: 45, moodScore: 92, breathFlow: 55 },
  { day: 'Sun', mindfulMinutes: 50, moodScore: 96, breathFlow: 60 },
];

const MONTHLY_PROGRESS_DATA: WeeklyData[] = [
  { day: 'W1', mindfulMinutes: 110, moodScore: 72, breathFlow: 140 },
  { day: 'W2', mindfulMinutes: 145, moodScore: 80, breathFlow: 175 },
  { day: 'W3', mindfulMinutes: 180, moodScore: 88, breathFlow: 210 },
  { day: 'W4', mindfulMinutes: 216, moodScore: 94, breathFlow: 260 },
];

export const MindfulnessProgressChart: React.FC = () => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const data = timeframe === 'weekly' ? WEEKLY_PROGRESS_DATA : MONTHLY_PROGRESS_DATA;

  return (
    <div className="p-4 rounded-2xl skeuo-inset border border-white/80 space-y-3">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/60 pb-2.5">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-xl skeuo-btn text-white shadow-xs">
            <Waves className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-serif-display font-bold text-sm text-[#1e2a22]">
              Mindfulness Progress
            </h3>
            <p className="text-[10px] text-[#526b5c] font-medium">
              Waterflow consistency & mood trend metrics
            </p>
          </div>
        </div>

        {/* Timeframe selector */}
        <div className="flex skeuo-inset p-1 rounded-xl text-[11px] font-bold self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTimeframe('weekly')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              timeframe === 'weekly' ? 'skeuo-btn text-white' : 'text-[#5e6b62] hover:text-[#1e2a22]'
            }`}
          >
            Weekly
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('monthly')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              timeframe === 'monthly' ? 'skeuo-btn text-white' : 'text-[#5e6b62] hover:text-[#1e2a22]'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Mini Metric Badges */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2 rounded-xl bg-white/60 border border-white/90 text-center shadow-xs">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[#5e6b62]">Flow Rate</p>
          <p className="text-xs font-serif-display font-bold text-[#3d5e49] flex items-center justify-center gap-0.5">
            <TrendingUp className="w-3 h-3" />
            92%
          </p>
        </div>
        <div className="p-2 rounded-xl bg-white/60 border border-white/90 text-center shadow-xs">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[#5e6b62]">Mindful Mins</p>
          <p className="text-xs font-serif-display font-bold text-[#2a52be]">
            {timeframe === 'weekly' ? '216m' : '651m'}
          </p>
        </div>
        <div className="p-2 rounded-xl bg-white/60 border border-white/90 text-center shadow-xs">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[#5e6b62]">Serenity Index</p>
          <p className="text-xs font-serif-display font-bold text-[#5e3d78] flex items-center justify-center gap-0.5">
            <Sparkles className="w-3 h-3" />
            88 / 100
          </p>
        </div>
      </div>

      {/* Waterflow Recharts Area Chart */}
      <div className="h-44 w-full relative pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              {/* Water Gradient 1: Deep Emerald Flow */}
              <linearGradient id="waterFlowEmerald" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3d5e49" stopOpacity={0.75} />
                <stop offset="50%" stopColor="#68a37b" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#cee9d5" stopOpacity={0.05} />
              </linearGradient>

              {/* Water Gradient 2: Serene Aqua Wave */}
              <linearGradient id="waterFlowAqua" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2e78a6" stopOpacity={0.65} />
                <stop offset="50%" stopColor="#5ba4d1" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#d0e8f7" stopOpacity={0.02} />
              </linearGradient>

              {/* Water Gradient 3: Soft Lavender Ripple */}
              <linearGradient id="waterFlowLavender" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7a5ba3" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#e2d8f0" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.6)" />
            
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#5e6b62', fontSize: 10, fontWeight: 'bold' }} 
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#78887e', fontSize: 9 }} 
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="spatial-panel p-2.5 border border-white/90 shadow-xl rounded-xl text-xs space-y-1 backdrop-blur-md">
                      <p className="font-serif-display font-bold text-[#1e2a22] border-b border-white/60 pb-1">
                        {label} Mindful Session
                      </p>
                      <div className="text-[11px] font-semibold space-y-0.5">
                        <p className="text-[#3d5e49] flex items-center justify-between gap-3">
                          <span>Mindful Minutes:</span>
                          <span className="font-bold">{payload[0]?.value} mins</span>
                        </p>
                        <p className="text-[#2e78a6] flex items-center justify-between gap-3">
                          <span>Serenity Score:</span>
                          <span className="font-bold">{payload[1]?.value}%</span>
                        </p>
                        <p className="text-[#7a5ba3] flex items-center justify-between gap-3">
                          <span>Breathing Flow:</span>
                          <span className="font-bold">{payload[2]?.value} cycles</span>
                        </p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Layered Waterflowing Smooth Curves */}
            <Area
              type="natural"
              dataKey="mindfulMinutes"
              name="Mindful Mins"
              stroke="#3d5e49"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#waterFlowEmerald)"
            />
            <Area
              type="natural"
              dataKey="moodScore"
              name="Mood Serenity"
              stroke="#2e78a6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#waterFlowAqua)"
            />
            <Area
              type="natural"
              dataKey="breathFlow"
              name="Breathing Flow"
              stroke="#7a5ba3"
              strokeWidth={1.5}
              strokeDasharray="4 2"
              fillOpacity={1}
              fill="url(#waterFlowLavender)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend / Waterflow Stream Labels */}
      <div className="flex items-center justify-center space-x-4 pt-1 text-[10px] font-bold text-[#5e6b62]">
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#3d5e49] shadow-xs" />
          <span>Mindful Mins</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2e78a6] shadow-xs" />
          <span>Serenity Trend</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#7a5ba3] shadow-xs" />
          <span>Breathing Wave</span>
        </div>
      </div>
    </div>
  );
};

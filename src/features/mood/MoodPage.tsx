import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { MoodLog } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Smile, Frown, Sparkles, Send, Calendar, AlertCircle, 
  Activity, TrendingUp, Heart 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, BarChart, Bar 
} from 'recharts';
import toast from 'react-hot-toast';

export const MoodPage: React.FC = () => {
  const { user, partner } = useAuth();
  const [moods, setMoods] = useState<MoodLog[]>([]);
  const [selectedEmoji, setSelectedEmoji] = useState('😊');
  const [note, setNote] = useState('');

  const moodOptions = [
    { emoji: '🥰', label: 'Loved', score: 5, color: 'bg-rose-500/10 text-rose-500 border-rose-500/30' },
    { emoji: '😊', label: 'Happy', score: 4, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' },
    { emoji: '🤩', label: 'Excited', score: 5, color: 'bg-amber-500/10 text-amber-500 border-amber-500/30' },
    { emoji: '😴', label: 'Tired', score: 3, color: 'bg-blue-500/10 text-blue-500 border-blue-500/30' },
    { emoji: '😢', label: 'Sad', score: 2, color: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/30' },
    { emoji: '😠', label: 'Angry', score: 1, color: 'bg-red-500/10 text-red-500 border-red-500/30' }
  ];

  const loadMoods = () => {
    setMoods(dbService.getMoods());
  };

  useEffect(() => {
    loadMoods();

    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'MOOD_UPDATED') {
        loadMoods();
      }
    });

    return () => unsubscribe();
  }, []);

  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    dbService.saveMood(selectedEmoji, note);
    toast.success('Mood logged and partner notified! 🎭');
    setNote('');
    loadMoods();
  };

  // Extract partner's latest mood
  const partnerMoods = moods
    .filter(m => m.userUid === partner?.uid)
    .sort((a,b) => b.timestamp - a.timestamp);
  
  const partnerLatestMood = partnerMoods.length > 0 ? partnerMoods[0] : null;

  // Extract user's latest mood
  const myMoods = moods
    .filter(m => m.userUid === user?.uid)
    .sort((a,b) => b.timestamp - a.timestamp);
  const myLatestMood = myMoods.length > 0 ? myMoods[0] : null;

  // Format Recharts chart data (Last 7 days scores)
  const getChartData = () => {
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().substring(0, 10);
    }).reverse();

    return last7Days.map(dateStr => {
      const userMood = moods.find(m => m.userUid === user?.uid && m.date === dateStr);
      const partnerMood = moods.find(m => m.userUid === partner?.uid && m.date === dateStr);

      const userOpt = moodOptions.find(o => o.emoji === userMood?.mood);
      const partnerOpt = moodOptions.find(o => o.emoji === partnerMood?.mood);

      const dayLabel = new Date(dateStr).toLocaleDateString([], { weekday: 'short' });

      return {
        name: dayLabel,
        'My Mood': userOpt ? userOpt.score : null,
        'Partner Mood': partnerOpt ? partnerOpt.score : null
      };
    });
  };

  const chartData = getChartData();

  // Format Mood Distribution (Bar Chart counts)
  const getDistributionData = () => {
    const counts: { [key: string]: number } = { '🥰': 0, '😊': 0, '🤩': 0, '😴': 0, '😢': 0, '😠': 0 };
    moods.forEach(m => {
      if (counts[m.mood] !== undefined) {
        counts[m.mood]++;
      }
    });

    return Object.keys(counts).map(emoji => {
      const opt = moodOptions.find(o => o.emoji === emoji);
      return {
        name: opt ? `${emoji} ${opt.label}` : emoji,
        Count: counts[emoji]
      };
    });
  };

  const distributionData = getDistributionData();

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Mood Tracker</h2>
          <p className="text-gray-400 text-sm mt-1">Check-in daily to share how you feel and track stats together.</p>
        </div>
      </header>

      {/* INNER SCROLL CONTAINER */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 md:p-8 overflow-y-auto">
        
        {/* LEFT PANEL: CHECK-IN & PARTNER STATUS */}
        <div className="lg:col-span-1 flex flex-col gap-6 text-left">
          
          {/* Mood Check-In Form */}
          <GlassCard hoverable={false} className="border-glass-border">
            <h3 className="font-heading font-extrabold text-base mb-4 text-white">How are you feeling today?</h3>
            <form onSubmit={handleCheckIn} className="flex flex-col gap-4">
              
              {/* Emojis selection */}
              <div className="grid grid-cols-3 gap-2">
                {moodOptions.map(opt => (
                  <button
                    key={opt.emoji}
                    type="button"
                    onClick={() => setSelectedEmoji(opt.emoji)}
                    className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-1 transition-all ${
                      selectedEmoji === opt.emoji 
                        ? 'border-accent-indigo bg-accent-indigo/10 scale-105' 
                        : 'border-glass-border bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-2xl animate-pulse">{opt.emoji}</span>
                    <span className="text-[10px] font-semibold text-gray-300">{opt.label}</span>
                  </button>
                ))}
              </div>

              {/* Notes */}
              <div className="flex flex-col gap-1.5 mt-2">
                <label className="text-xs font-semibold text-gray-400 px-1">Describe your day (Optional)</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="What is making you feel this way?"
                  className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs min-h-[80px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-accent-indigo/15"
              >
                <Send className="w-3.5 h-3.5" /> Check In Mood
              </button>
            </form>
          </GlassCard>

          {/* PARTNER CURRENT MOOD STATUS */}
          <GlassCard hoverable={false} className="border-glass-border bg-gradient-to-tr from-accent-cyan/5 to-transparent">
            <span className="text-[10px] font-bold text-accent-cyan tracking-widest uppercase mb-1 block">
              PARTNER STATUS
            </span>
            {partnerLatestMood ? (
              <div className="mt-3 flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-glass-border flex items-center justify-center text-3xl">
                  {partnerLatestMood.mood}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white leading-none">
                    {partner?.displayName || 'Taylor'} is feeling{' '}
                    {moodOptions.find(o => o.emoji === partnerLatestMood.mood)?.label || 'Good'}
                  </h4>
                  <p className="text-xs text-gray-400 italic mt-2 leading-relaxed">
                    "{partnerLatestMood.note || 'No description provided.'}"
                  </p>
                  <span className="text-[9px] text-gray-500 font-mono mt-3 block">
                    Logged: {new Date(partnerLatestMood.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-gray-500 gap-1 mt-2">
                <Frown className="w-8 h-8 opacity-30 text-accent-indigo" />
                <span className="text-xs">Partner hasn't checked-in today</span>
              </div>
            )}
          </GlassCard>

        </div>

        {/* RIGHT PANEL: CHARTS & MOOD LOGS */}
        <div className="lg:col-span-2 flex flex-col gap-6 text-left">
          
          {/* Weekly Mood Trend Area Chart */}
          <GlassCard hoverable={false} className="border-glass-border">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-heading font-extrabold text-base text-white">Weekly Mood Trends</h3>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> 7-Day Score
              </span>
            </div>

            <div className="w-full h-56 mt-2 font-mono text-[10px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="userMoodG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="partnerMoodG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#6B7280" />
                  <YAxis domain={[1, 5]} tickCount={5} stroke="#6B7280" />
                  <Tooltip contentStyle={{ backgroundColor: '#121826', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', color: '#FFF' }} />
                  <Area type="monotone" dataKey="My Mood" stroke="#6366F1" fillOpacity={1} fill="url(#userMoodG)" strokeWidth={2.5} connectNulls />
                  <Area type="monotone" dataKey="Partner Mood" stroke="#06B6D4" fillOpacity={1} fill="url(#partnerMoodG)" strokeWidth={2.5} connectNulls />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 justify-center text-xs mt-3">
              <span className="flex items-center gap-1.5 text-gray-300 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-accent-indigo" /> My Mood
              </span>
              <span className="flex items-center gap-1.5 text-gray-300 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-accent-cyan" /> Partner's Mood
              </span>
            </div>
          </GlassCard>

          {/* Distribution + History Logs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Mood distribution bar chart */}
            <GlassCard hoverable={false} className="border-glass-border">
              <h3 className="font-heading font-extrabold text-xs text-gray-400 tracking-wider uppercase mb-4">Mood Distribution</h3>
              <div className="w-full h-44 mt-2 font-mono text-[9px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distributionData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#6B7280" />
                    <YAxis stroke="#6B7280" />
                    <Tooltip contentStyle={{ backgroundColor: '#121826', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', color: '#FFF' }} />
                    <Bar dataKey="Count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* History logs */}
            <GlassCard hoverable={false} className="border-glass-border">
              <h3 className="font-heading font-extrabold text-xs text-gray-400 tracking-wider uppercase mb-4">Recent Logs</h3>
              <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[180px] pr-1">
                {moods.slice(0, 5).map(m => (
                  <div key={m.id} className="p-2 rounded-xl border border-glass-border bg-white/5 flex gap-2.5 items-center">
                    <span className="text-xl">{m.mood}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-white">
                          {m.userUid === user?.uid ? 'Me' : (partner?.displayName || 'Taylor')}
                        </span>
                        <span className="text-[8px] text-gray-500 font-mono">
                          {new Date(m.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 truncate mt-0.5">{m.note || 'No notes.'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

          </div>

        </div>

      </div>

    </div>
  );
};

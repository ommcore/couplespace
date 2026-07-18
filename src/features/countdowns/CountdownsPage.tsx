import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/db';
import { Countdown } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Hourglass, Plus, Calendar, Trash2, X, Clock, 
  MapPin, Gift, Sparkles, AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const CountdownsPage: React.FC = () => {
  const [countdowns, setCountdowns] = useState<Countdown[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Form states
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState<'meeting' | 'anniversary' | 'birthday' | 'vacation' | 'custom'>('custom');
  const [color, setColor] = useState('#6366F1');

  const categories = [
    { value: 'meeting', label: 'Next Meeting', icon: MapPin, defaultColor: '#6366F1' },
    { value: 'anniversary', label: 'Anniversary', icon: Sparkles, defaultColor: '#EC4899' },
    { value: 'birthday', label: 'Birthday', icon: Gift, defaultColor: '#F59E0B' },
    { value: 'vacation', label: 'Vacation/Trip', icon: Calendar, defaultColor: '#06B6D4' },
    { value: 'custom', label: 'Custom Event', icon: Hourglass, defaultColor: '#8B5CF6' }
  ];

  const colors = ['#6366F1', '#EC4899', '#F59E0B', '#06B6D4', '#8B5CF6', '#10B981'];

  const loadCountdowns = () => {
    setCountdowns(dbService.getCountdowns());
  };

  useEffect(() => {
    loadCountdowns();

    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'COUNTDOWNS_UPDATED') {
        loadCountdowns();
      }
    });

    // Ticking interval for live counters
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetDate) {
      toast.error('Please enter a title and select a date');
      return;
    }

    dbService.saveCountdown({
      id: '',
      title,
      targetDate,
      category,
      color
    });

    toast.success('Countdown added! ⏳');
    
    // Reset Form
    setTitle('');
    setTargetDate('');
    setCategory('custom');
    setColor('#6366F1');
    setAddModalOpen(false);
    loadCountdowns();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.deleteCountdown(id);
    loadCountdowns();
    toast.success('Countdown deleted');
  };

  // Calculations for time left
  const getTimeRemaining = (endTimeStr: string) => {
    const total = Date.parse(endTimeStr) - currentTime;
    const seconds = Math.max(0, Math.floor((total / 1000) % 60));
    const minutes = Math.max(0, Math.floor((total / 1000 / 60) % 60));
    const hours = Math.max(0, Math.floor((total / (1000 * 60 * 60)) % 24));
    const days = Math.max(0, Math.floor(total / (1000 * 60 * 60 * 24)));

    return { total, days, hours, minutes, seconds };
  };

  // Helper to draw progress circle: returns strokeDashoffset
  // For visual mockup, we scale offset between 0 and 250 days. If >250 days, clamp to 100% full.
  const getCircleOffset = (days: number) => {
    const radius = 50;
    const circumference = 2 * Math.PI * radius; // ~314.16
    const maxDays = 100; // Reference maximum
    const percentage = Math.min(100, (days / maxDays) * 100);
    const strokeDashoffset = circumference - (percentage / 100) * circumference;
    return { circumference, strokeDashoffset };
  };

  const getCategoryIcon = (cat: string) => {
    const matched = categories.find(c => c.value === cat);
    if (matched) {
      const IconComp = matched.icon;
      return <IconComp className="w-4 h-4 text-white" />;
    }
    return <Hourglass className="w-4 h-4 text-white" />;
  };

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Countdowns</h2>
          <p className="text-gray-400 text-sm mt-1">Track days and hours until meetings, anniversaries, and flights.</p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan text-white hover:scale-105 transition-all flex items-center gap-1.5 shadow-lg shadow-accent-indigo/25 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" /> Add Countdown
        </button>
      </header>

      {/* COUNTDOWNS GRID */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        {countdowns.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {countdowns.map(c => {
              const { days, hours, minutes, seconds } = getTimeRemaining(c.targetDate);
              const { circumference, strokeDashoffset } = getCircleOffset(days);

              return (
                <GlassCard 
                  key={c.id}
                  hoverable={false}
                  className="flex flex-col justify-between p-6 relative overflow-hidden group hover:border-glass-border-hover border-glass-border transition-colors h-[280px]"
                >
                  <div className="flex justify-between items-start">
                    {/* Icon tag */}
                    <div 
                      className="w-8 h-8 rounded-xl flex items-center justify-center border border-white/10"
                      style={{ backgroundColor: c.color }}
                    >
                      {getCategoryIcon(c.category)}
                    </div>

                    {/* Delete */}
                    <button 
                      onClick={(e) => handleDelete(c.id, e)}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Title & Circle flex */}
                  <div className="flex items-center gap-6 my-4">
                    {/* SVG progress circle */}
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        {/* Track circle */}
                        <circle
                          cx="56"
                          cy="56"
                          r="50"
                          className="stroke-white/5"
                          strokeWidth="8"
                          fill="transparent"
                        />
                        {/* Progress circle */}
                        <circle
                          cx="56"
                          cy="56"
                          r="50"
                          stroke={c.color}
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          className="transition-all duration-1000"
                        />
                      </svg>
                      {/* Inside circle number */}
                      <div className="absolute flex flex-col items-center justify-center">
                        <span className="font-heading font-black text-2xl text-white leading-none">{days}</span>
                        <span className="text-[10px] text-gray-400 font-semibold mt-1">DAYS</span>
                      </div>
                    </div>

                    {/* Meta info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading font-extrabold text-base text-white truncate leading-tight">
                        {c.title}
                      </h3>
                      <p className="text-xs text-gray-400 mt-1 font-mono">
                        Target: {new Date(c.targetDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  {/* Time Ticker Footer */}
                  <div className="border-t border-glass-border/30 pt-3 flex justify-between items-center text-xs text-gray-300">
                    <span className="flex items-center gap-1 text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                      <Clock className="w-3.5 h-3.5" /> Live Tick
                    </span>
                    <div className="flex gap-2 font-mono font-bold text-xs text-gradient-primary">
                      <span>{hours.toString().padStart(2, '0')}h</span>
                      <span>{minutes.toString().padStart(2, '0')}m</span>
                      <span>{seconds.toString().padStart(2, '0')}s</span>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        ) : (
          <div className="py-24 flex flex-col items-center justify-center text-gray-500 gap-2">
            <Hourglass className="w-12 h-12 opacity-35 text-accent-indigo" />
            <span className="text-sm font-semibold">No countdowns set</span>
            <p className="text-xs text-gray-400">Add a vacation trip, anniversary target, or the next flight meet date!</p>
          </div>
        )}
      </div>

      {/* ADD COUNTDOWN MODAL */}
      <AnimatePresence>
        {addModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-6">
            <motion.div 
              className="w-full max-w-md bg-background-secondary border border-glass-border rounded-[32px] p-6 text-left shadow-2xl relative"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              {/* Close */}
              <button 
                onClick={() => setAddModalOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-full bg-white/5 border border-glass-border hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-heading font-bold text-xl mb-4 text-white">Add Countdown</h3>
              
              <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
                
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Countdown Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                    }}
                    placeholder="e.g. Flying to London ✈️"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Target Date-Time */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Target Date & Time</label>
                  <input
                    type="datetime-local"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="bg-background-primary border border-glass-border rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none font-mono"
                  />
                </div>

                {/* Category & Accent color */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Category */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-400 px-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => {
                        const val = e.target.value as any;
                        setCategory(val);
                        // Auto match color
                        const catInfo = categories.find(c => c.value === val);
                        if (catInfo) setColor(catInfo.defaultColor);
                      }}
                      className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                    >
                      {categories.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Accent Color picker */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-semibold text-gray-400 px-1">Color Tag</label>
                    <div className="flex flex-wrap gap-1.5 items-center mt-2.5">
                      {colors.map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setColor(c)}
                          className={`w-4 h-4 rounded-full border-2 transition-transform hover:scale-125 ${color === c ? 'border-white scale-110' : 'border-transparent'}`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 mt-2 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] active:scale-95 transition-all text-xs"
                >
                  Start Countdown
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

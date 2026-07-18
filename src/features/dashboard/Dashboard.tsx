import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { GlassCard } from '../../components/GlassCard';
import { 
  Heart, Sun, CloudRain, Clock, MapPin, Sparkles, Image, 
  ArrowRight, Compass, Flame, Smile, Plus, MessageSquare 
} from 'lucide-react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, partner } = useAuth();
  
  const [daysCount, setDaysCount] = useState(0);
  const [localTime, setLocalTime] = useState('');
  const [partnerTime, setPartnerTime] = useState('');
  const [activeQuote, setActiveQuote] = useState('');
  const [countdownText, setCountdownText] = useState('');
  const [recentMemory, setRecentMemory] = useState<any>(null);

  const quotes = [
    "Distance means nothing when someone means everything.",
    "No matter how far you manage to go, distance will never be able to erase those beautiful memories.",
    "We are the perfect couple, we are just not in the perfect situation.",
    "Together forever, never apart. Maybe in distance, but never in heart.",
    "Distance makes the heart grow fonder, but it definitely makes the rest of you lonely."
  ];

  // Helper to calculate days between two dates
  const calculateDays = (dateStr: string) => {
    const start = new Date(dateStr);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  useEffect(() => {
    // Select daily quote
    const date = new Date();
    const quoteIdx = date.getDate() % quotes.length;
    setActiveQuote(quotes[quoteIdx]);

    // Set relationship days
    if (user?.spaceId) {
      // Seed data has 2024-06-20
      setDaysCount(calculateDays('2024-06-20'));
    } else {
      setDaysCount(0);
    }

    // Refresh times
    const updateTimes = () => {
      const now = new Date();
      
      // User time
      setLocalTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

      // Partner time
      if (partner?.timezone) {
        try {
          const pTime = now.toLocaleTimeString([], {
            timeZone: partner.timezone,
            hour: '2-digit',
            minute: '2-digit'
          });
          setPartnerTime(pTime);
        } catch (e) {
          setPartnerTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
      } else {
        setPartnerTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
    };

    updateTimes();
    const timer = setInterval(updateTimes, 60000);

    // Get recent memory
    const memories = dbService.getMemories();
    if (memories.length > 0) {
      setRecentMemory(memories[0]);
    }

    // Calculate nearest countdown
    const countdowns = dbService.getCountdowns();
    if (countdowns.length > 0) {
      const sorted = [...countdowns].sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());
      const nearest = sorted[0];
      const diff = new Date(nearest.targetDate).getTime() - Date.now();
      const days = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
      setCountdownText(`${days} days left until ${nearest.title}`);
    } else {
      setCountdownText('No active countdowns. Set one in Settings!');
    }

    return () => clearInterval(timer);
  }, [user, partner]);

  // Handle Quick Actions
  const handleThinkingOfYou = () => {
    dbService.sendThinkingOfYou();
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#6366F1', '#3B82F6', '#EC4899']
    });
    toast.success('Sent! Let partner know they are on your mind. ❤️');
  };

  const handleHug = () => {
    dbService.sendVirtualHug();
    // Vibrate phone
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 200]);
    }
    toast.success('Virtual Hug sent! Feel the embrace. 🤗');
  };

  // Weather simulation mapping based on locations
  const getWeather = (locationStr?: string) => {
    if (!locationStr) return { temp: '22°C', label: 'Clear', icon: Sun };
    const loc = locationStr.toLowerCase();
    if (loc.includes('london') || loc.includes('uk')) {
      return { temp: '16°C', label: 'Light Rain', icon: CloudRain };
    }
    if (loc.includes('new york') || loc.includes('ny') || loc.includes('usa')) {
      return { temp: '27°C', label: 'Sunny', icon: Sun };
    }
    return { temp: '21°C', label: 'Partly Cloudy', icon: Sun };
  };

  const localWeather = getWeather(user?.location);
  const partnerWeather = getWeather(partner?.location);

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="flex-1 flex flex-col gap-6 lg:pl-72 p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24 lg:pb-8 text-white select-none">
      
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-glass-border/30 pb-6 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl text-gradient-primary">
            {getGreeting()}, {user?.displayName || 'Alex'}
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Today is {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}.
          </p>
        </div>

        {/* STREAK WIDGET */}
        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/5 border border-glass-border backdrop-blur-md">
          <Flame className="w-5 h-5 text-amber-500 animate-bounce" />
          <div className="text-left">
            <p className="text-xs text-gray-400 font-semibold tracking-wider leading-none">STREAK</p>
            <p className="text-sm font-bold text-white mt-1">{user?.streak || 15} Days Syncing</p>
          </div>
        </div>
      </header>

      {/* DASHBOARD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* RELATIONSHIP STREAK CARD */}
        <GlassCard className="md:col-span-2 flex flex-col justify-between relative min-h-[160px] md:min-h-[180px] bg-gradient-to-tr from-accent-indigo/15 via-transparent to-transparent">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-accent-cyan tracking-widest uppercase mb-1 block">
                OUR TIMELINE
              </span>
              <h3 className="font-heading font-extrabold text-2xl sm:text-3xl text-white mt-2">
                {daysCount > 0 ? `${daysCount} Days Together` : 'Start Your Journey'}
              </h3>
              <p className="text-xs text-gray-400 mt-1.5 leading-relaxed max-w-sm">
                Since we decided to link our hearts on June 20, 2024. Distance means nothing when you have someone so special.
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-accent-indigo/10 border border-accent-indigo/25 flex items-center justify-center">
              <Heart className="w-6 h-6 text-accent-indigo animate-heartbeat" />
            </div>
          </div>

          <div className="border-t border-glass-border/30 pt-3 mt-4 flex items-center justify-between text-xs text-gray-400">
            <span>Anniversary: June 20, 2024</span>
            <button 
              onClick={() => navigate('/timeline')}
              className="flex items-center gap-1 text-accent-indigo hover:text-white transition-colors font-semibold"
            >
              Timeline details <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </GlassCard>

        {/* ACTIVE COUNTDOWN WIDGET */}
        <GlassCard className="flex flex-col justify-between bg-gradient-to-br from-accent-rose/10 via-transparent to-transparent">
          <div>
            <span className="text-[10px] font-bold text-accent-rose tracking-widest uppercase mb-1 block">
              COUNTDOWN
            </span>
            <h3 className="font-heading font-extrabold text-lg text-white mt-2 leading-snug">
              {countdownText.includes('left') ? countdownText.split('until')[0].trim() : countdownText}
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              {countdownText.includes('until') ? `Until ${countdownText.split('until')[1].trim()}` : ''}
            </p>
          </div>

          <div className="border-t border-glass-border/30 pt-3 mt-4 flex items-center justify-between text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-accent-rose" /> Counting Down
            </span>
            <button 
              onClick={() => navigate('/countdowns')}
              className="text-accent-rose hover:text-white transition-colors font-semibold"
            >
              View All
            </button>
          </div>
        </GlassCard>

        {/* TIMEZONE & WEATHER COMPARE */}
        <GlassCard className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-glass-border/40">
          
          {/* USER INFO */}
          <div className="flex flex-col justify-between pr-0 sm:pr-4 pb-4 sm:pb-0 text-left">
            <div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <MapPin className="w-3.5 h-3.5 text-accent-indigo" />
                <span>My Location: {user?.location || 'New York'}</span>
              </div>
              <p className="font-heading font-black text-3xl text-white mt-3 font-mono">
                {localTime}
              </p>
              <p className="text-xs text-gray-400 mt-1">Local Timezone</p>
            </div>
            
            <div className="flex items-center gap-2 mt-4">
              <localWeather.icon className="w-5 h-5 text-accent-indigo" />
              <span className="text-sm font-semibold">{localWeather.temp}</span>
              <span className="text-xs text-gray-400">• {localWeather.label}</span>
            </div>
          </div>

          {/* PARTNER INFO */}
          <div className="flex flex-col justify-between pl-0 sm:pl-6 pt-4 sm:pt-0 text-left">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <MapPin className="w-3.5 h-3.5 text-accent-cyan" />
                  <span>{partner?.displayName || 'Taylor'}'s Location: {partner?.location || 'London'}</span>
                </div>
                {/* Online Dot */}
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border border-background-primary" />
              </div>
              
              <p className="font-heading font-black text-3xl text-white mt-3 font-mono">
                {partnerTime}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {partner?.displayName || 'Partner'}'s Time (Active now)
              </p>
            </div>

            <div className="flex items-center gap-2 mt-4">
              <partnerWeather.icon className="w-5 h-5 text-accent-cyan" />
              <span className="text-sm font-semibold">{partnerWeather.temp}</span>
              <span className="text-xs text-gray-400">• {partnerWeather.label}</span>
            </div>
          </div>
        </GlassCard>

        {/* DAILY QUOTE CARD */}
        <GlassCard className="flex flex-col justify-between bg-gradient-to-tr from-accent-cyan/10 via-transparent to-transparent">
          <div>
            <span className="text-[10px] font-bold text-accent-cyan tracking-widest uppercase mb-1 block">
              DAILY MOTIVATION
            </span>
            <p className="text-sm font-semibold italic text-gray-200 mt-3 leading-relaxed">
              "{activeQuote}"
            </p>
          </div>

          <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold border-t border-glass-border/30 pt-3 mt-4 flex items-center justify-between">
            <span>Updated Daily</span>
            <Smile className="w-3.5 h-3.5 text-accent-cyan" />
          </div>
        </GlassCard>

        {/* QUICK ACTIONS COMMAND CENTER */}
        <GlassCard className="md:col-span-2 text-left">
          <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mb-4 block">
            QUICK ACTIONS & CONNECT
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
            
            {/* Thinking of You */}
            <button
              onClick={handleThinkingOfYou}
              className="p-4 rounded-2xl bg-white/5 border border-glass-border hover:border-accent-indigo hover:bg-accent-indigo/5 transition-all text-left flex flex-col justify-between h-28"
            >
              <Heart className="w-5 h-5 text-accent-indigo animate-pulse" />
              <div>
                <p className="text-xs font-bold text-white">Thinking of You</p>
                <p className="text-[10px] text-gray-400 mt-1">Send heart burst</p>
              </div>
            </button>

            {/* Virtual Hug */}
            <button
              onClick={handleHug}
              className="p-4 rounded-2xl bg-white/5 border border-glass-border hover:border-accent-rose hover:bg-accent-rose/5 transition-all text-left flex flex-col justify-between h-28"
            >
              <Smile className="w-5 h-5 text-accent-rose" />
              <div>
                <p className="text-xs font-bold text-white">Virtual Hug</p>
                <p className="text-[10px] text-gray-400 mt-1">Triggers vibration</p>
              </div>
            </button>

            {/* Write Letter */}
            <button
              onClick={() => navigate('/letters')}
              className="p-4 rounded-2xl bg-white/5 border border-glass-border hover:border-accent-blue hover:bg-accent-blue/5 transition-all text-left flex flex-col justify-between h-28"
            >
              <MessageSquare className="w-5 h-5 text-accent-blue" />
              <div>
                <p className="text-xs font-bold text-white">Write Letter</p>
                <p className="text-[10px] text-gray-400 mt-1">Parchment themes</p>
              </div>
            </button>

            {/* Add Memory */}
            <button
              onClick={() => navigate('/gallery')}
              className="p-4 rounded-2xl bg-white/5 border border-glass-border hover:border-accent-cyan hover:bg-accent-cyan/5 transition-all text-left flex flex-col justify-between h-28"
            >
              <Plus className="w-5 h-5 text-accent-cyan" />
              <div>
                <p className="text-xs font-bold text-white">Add Memory</p>
                <p className="text-[10px] text-gray-400 mt-1">Upload memories</p>
              </div>
            </button>

          </div>
        </GlassCard>

        {/* RECENT MEMORY PREVIEW */}
        <GlassCard className="flex flex-col justify-between p-0 overflow-hidden">
          {recentMemory ? (
            <div className="relative w-full h-full flex flex-col justify-between group">
              <img 
                src={recentMemory.photoUrl} 
                alt="Recent memory" 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
              
              <div className="p-6 relative z-10">
                <span className="text-[9px] font-bold text-accent-cyan tracking-widest uppercase bg-black/45 border border-glass-border px-2 py-0.5 rounded-full inline-block">
                  LATEST MEMORY
                </span>
              </div>
              
              <div className="p-6 relative z-10 text-left">
                <p className="text-xs text-gray-300 font-semibold italic truncate">
                  "{recentMemory.caption}"
                </p>
                <div className="flex justify-between items-center mt-3 border-t border-white/10 pt-2.5">
                  <span className="text-[10px] text-gray-400">{recentMemory.date}</span>
                  <button 
                    onClick={() => navigate('/gallery')}
                    className="text-[10px] font-bold text-accent-cyan hover:underline flex items-center gap-0.5"
                  >
                    Gallery <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 flex flex-col justify-between h-full text-left">
              <div>
                <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mb-1 block">
                  LATEST MEMORY
                </span>
                <p className="text-xs text-gray-400 mt-4 leading-normal">
                  No memories uploaded yet. Share your first memory together!
                </p>
              </div>
              <button 
                onClick={() => navigate('/gallery')}
                className="mt-6 px-4 py-2 border border-glass-border hover:bg-white/5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Image className="w-4 h-4 text-accent-indigo" /> Upload Memory
              </button>
            </div>
          )}
        </GlassCard>

      </div>
    </div>
  );
};

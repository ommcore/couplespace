import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { FocusSession } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Timer, Play, Pause, RotateCcw, Volume2, VolumeX, 
  Sparkles, Coffee, BookOpen, Clock, BarChart2 
} from 'lucide-react';
import toast from 'react-hot-toast';

export const FocusPage: React.FC = () => {
  const { user } = useAuth();
  
  const [session, setSession] = useState<FocusSession>({
    spaceId: 'space-abc',
    isActive: false,
    startTime: 0,
    duration: 1500, // 25 min in seconds
    mode: 'focus',
    startedBy: ''
  });

  const [timeLeft, setTimeLeft] = useState(1500);
  const [ambientTrack, setAmbientTrack] = useState<'none' | 'lofi' | 'rain' | 'night'>('none');
  const [audioVolume, setAudioVolume] = useState(0.4);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<any>(null);

  const tracks = {
    lofi: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Lo-fi mock stream
    rain: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', // Rain mock stream
    night: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' // Cafe mock stream
  };

  const loadSession = () => {
    const active = dbService.getFocusSession();
    setSession(active);
  };

  useEffect(() => {
    loadSession();

    // Subscribe to Focus ticks
    const unsubscribe = dbService.subscribe((type, data) => {
      if (type === 'FOCUS_UPDATED') {
        setSession(data);
      }
    });

    return () => {
      unsubscribe();
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Timer Tick Engine
  useEffect(() => {
    if (session.isActive) {
      const tick = () => {
        const elapsed = Math.floor((Date.now() - session.startTime) / 1000);
        const remaining = Math.max(0, session.duration - elapsed);
        
        setTimeLeft(remaining);

        if (remaining <= 0) {
          // Timer finished
          if (intervalRef.current) clearInterval(intervalRef.current);
          handleTimerComplete();
        }
      };

      tick(); // Immediate tick
      intervalRef.current = setInterval(tick, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      
      // Calculate remaining if paused
      if (session.pausedAt && session.pausedTime) {
        setTimeLeft(session.pausedTime);
      } else {
        setTimeLeft(session.duration);
      }
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [session]);

  // Ambient Audio Controls
  useEffect(() => {
    if (ambientTrack !== 'none') {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      const audioUrl = tracks[ambientTrack];
      audioRef.current = new Audio(audioUrl);
      audioRef.current.loop = true;
      audioRef.current.volume = audioVolume;
      
      if (audioPlaying) {
        audioRef.current.play().catch(e => console.log('Audio load failed', e));
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    }
  }, [ambientTrack]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioVolume;
    }
  }, [audioVolume]);

  const toggleAudioPlayback = () => {
    if (!audioRef.current && ambientTrack !== 'none') {
      const audioUrl = tracks[ambientTrack];
      audioRef.current = new Audio(audioUrl);
      audioRef.current.loop = true;
      audioRef.current.volume = audioVolume;
    }

    if (audioRef.current) {
      if (audioPlaying) {
        audioRef.current.pause();
        setAudioPlaying(false);
      } else {
        audioRef.current.play().catch(e => console.log(e));
        setAudioPlaying(true);
      }
    }
  };

  const handleStartTimer = () => {
    const updated = dbService.updateFocusSession({
      isActive: true,
      startTime: Date.now(),
      duration: session.pausedTime || 1500, // resume or start fresh
      pausedAt: undefined,
      pausedTime: undefined,
      startedBy: user?.uid || 'user-a'
    });
    setSession(updated);
    toast.success('Focus session started with partner!');
  };

  const handlePauseTimer = () => {
    const elapsed = Math.floor((Date.now() - session.startTime) / 1000);
    const remaining = Math.max(0, session.duration - elapsed);
    
    const updated = dbService.updateFocusSession({
      isActive: false,
      pausedAt: Date.now(),
      pausedTime: remaining,
      startedBy: ''
    });
    setSession(updated);
    toast.success('Focus session paused');
  };

  const handleResetTimer = () => {
    const updated = dbService.updateFocusSession({
      isActive: false,
      startTime: 0,
      duration: 1500, // Reset to 25 mins
      mode: 'focus',
      pausedAt: undefined,
      pausedTime: undefined,
      startedBy: ''
    });
    setSession(updated);
    setTimeLeft(1500);
    toast.success('Timer reset');
  };

  const handleTimerComplete = () => {
    const currentMode = session.mode;
    const nextMode = currentMode === 'focus' ? 'break' : 'focus';
    const nextDuration = nextMode === 'focus' ? 1500 : 300; // 25 min vs 5 min break

    const updated = dbService.updateFocusSession({
      isActive: false,
      startTime: 0,
      duration: nextDuration,
      mode: nextMode,
      pausedAt: undefined,
      pausedTime: undefined,
      startedBy: ''
    });
    setSession(updated);
    setTimeLeft(nextDuration);

    // Audio alarm
    toast.success(currentMode === 'focus' ? 'Focus completed! Take a break. ☕' : 'Break ended! Time to focus.');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Focus Space</h2>
          <p className="text-gray-400 text-sm mt-1">Study and work together using a synchronized Pomodoro clock.</p>
        </div>
      </header>

      {/* INNER GRID */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 md:p-8 overflow-y-auto">
        
        {/* LEFT COLUMN: THE POMODORO TIMER PANEL */}
        <div className="lg:col-span-2 flex flex-col gap-4 text-center">
          <GlassCard hoverable={false} className="border-glass-border flex flex-col items-center justify-center p-12 min-h-[420px] bg-gradient-to-tr from-accent-indigo/10 to-transparent">
            
            {/* Mode Tag */}
            <span className={`px-4.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border mb-6 ${
              session.mode === 'focus' 
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-400' 
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
            }`}>
              {session.mode === 'focus' ? '⚡ Focus Mode' : '☕ Break Mode'}
            </span>

            {/* Timer digits */}
            <p className="font-heading font-black text-7xl sm:text-8xl tracking-widest text-white font-mono mt-2 select-text">
              {formatTime(timeLeft)}
            </p>

            {/* Control buttons */}
            <div className="flex gap-4 mt-8">
              {session.isActive ? (
                <button 
                  onClick={handlePauseTimer}
                  className="px-8 py-3.5 rounded-xl bg-white/10 border border-glass-border hover:bg-white/15 text-white font-bold text-sm transition-all flex items-center gap-1.5"
                >
                  <Pause className="w-4.5 h-4.5" /> Pause Sync
                </button>
              ) : (
                <button 
                  onClick={handleStartTimer}
                  className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-accent-indigo to-accent-blue text-white font-bold text-sm hover:scale-105 transition-all flex items-center gap-1.5 shadow-lg shadow-accent-indigo/25"
                >
                  <Play className="w-4.5 h-4.5" /> Start Focus
                </button>
              )}

              <button 
                onClick={handleResetTimer}
                className="p-3.5 rounded-xl bg-white/5 border border-glass-border hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                title="Reset timer"
              >
                <RotateCcw className="w-4.5 h-4.5" />
              </button>
            </div>

            {session.isActive && session.startedBy && (
              <span className="text-[10px] text-gray-500 font-mono mt-6 uppercase tracking-wider">
                Session active • Started by partner
              </span>
            )}
          </GlassCard>
        </div>

        {/* RIGHT COLUMN: MUSIC PLAYER & STATS */}
        <div className="lg:col-span-1 flex flex-col gap-6 text-left">
          
          {/* Ambient audio player */}
          <GlassCard hoverable={false} className="border-glass-border p-5">
            <h3 className="font-heading font-extrabold text-base mb-4 text-white">Ambient Player</h3>
            
            {/* Tracks List */}
            <div className="flex flex-col gap-2">
              {[
                { id: 'lofi', label: 'Chill Lo-Fi Stream', icon: Sparkles },
                { id: 'rain', label: 'Forest Rain Loop', icon: Coffee },
                { id: 'night', label: 'Night Cafe Ambience', icon: BookOpen }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setAmbientTrack(ambientTrack === t.id ? 'none' : t.id as any)}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    ambientTrack === t.id 
                      ? 'border-accent-indigo bg-accent-indigo/10 text-white' 
                      : 'border-glass-border bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  <span className="text-xs font-semibold">{t.label}</span>
                  {ambientTrack === t.id && <span className="w-1.5 h-1.5 rounded-full bg-accent-indigo" />}
                </button>
              ))}
            </div>

            {/* Playback Controls */}
            {ambientTrack !== 'none' && (
              <div className="border-t border-glass-border/30 pt-4 mt-5 flex items-center justify-between gap-4">
                <button
                  onClick={toggleAudioPlayback}
                  className="p-2.5 rounded-xl bg-accent-indigo text-white hover:bg-accent-blue transition-colors flex items-center gap-1.5 text-xs font-bold"
                >
                  {audioPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {audioPlaying ? 'Mute' : 'Play'}
                </button>

                {/* Volume slider */}
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {audioVolume === 0 ? <VolumeX className="w-4 h-4 text-gray-500" /> : <Volume2 className="w-4 h-4 text-gray-400" />}
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={audioVolume}
                    onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
                    className="flex-1 accent-accent-indigo h-1 bg-white/5 rounded-lg border border-glass-border appearance-none"
                  />
                </div>
              </div>
            )}
          </GlassCard>

          {/* STUDY STATS */}
          <GlassCard hoverable={false} className="border-glass-border p-5">
            <h3 className="font-heading font-extrabold text-base mb-4 text-white">Focus Statistics</h3>
            
            <div className="grid grid-cols-2 gap-3.5 mt-2">
              <div className="p-3 bg-white/5 border border-glass-border rounded-2xl">
                <Clock className="w-5 h-5 text-accent-indigo mb-1" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Total Time</span>
                <p className="text-sm font-bold text-white mt-1">120 Minutes</p>
              </div>
              <div className="p-3 bg-white/5 border border-glass-border rounded-2xl">
                <BarChart2 className="w-5 h-5 text-accent-cyan mb-1" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Sessions</span>
                <p className="text-sm font-bold text-white mt-1">4 Completed</p>
              </div>
            </div>
          </GlassCard>

        </div>

      </div>

    </div>
  );
};

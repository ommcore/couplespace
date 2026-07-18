import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { GlassCard } from '../../components/GlassCard';
import { 
  User, Settings, Shield, Bell, Palette, Globe, 
  MapPin, Heart, Flame, Trophy, Trash2, ShieldAlert, 
  Clock, BarChart3, FileDown 
} from 'lucide-react';
import toast from 'react-hot-toast';

export const ProfileSettingsPage: React.FC = () => {
  const { user, partner, updateProfile } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'profile' | 'settings' | 'stats'>('profile');

  // Form states
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [timezone, setTimezone] = useState(user?.timezone || '');
  const [favoriteFood, setFavoriteFood] = useState(user?.favorites?.food || '');
  const [favoriteMovie, setFavoriteMovie] = useState(user?.favorites?.movie || '');
  const [favoriteSong, setFavoriteSong] = useState(user?.favorites?.song || '');
  const [favoritePlace, setFavoritePlace] = useState(user?.favorites?.place || '');

  // Settings states
  const [notifLetters, setNotifLetters] = useState(true);
  const [notifCalendar, setNotifCalendar] = useState(true);
  const [notifFocus, setNotifFocus] = useState(true);

  // Timezone difference helper
  const [timeDiffText, setTimeDiffText] = useState('');

  useEffect(() => {
    if (user && partner) {
      try {
        const getOffset = (tz: string) => {
          const d = new Date();
          const tzDate = new Date(d.toLocaleString('en-US', { timeZone: tz }));
          const localDate = new Date(d.toLocaleString('en-US'));
          return (tzDate.getTime() - localDate.getTime()) / 3600000;
        };

        if (user.timezone && partner.timezone) {
          const userOffset = getOffset(user.timezone);
          const partnerOffset = getOffset(partner.timezone);
          const diff = partnerOffset - userOffset;
          
          if (diff === 0) {
            setTimeDiffText('You are in the same timezone!');
          } else {
            const direction = diff > 0 ? 'ahead of' : 'behind';
            setTimeDiffText(`${partner.displayName} is ${Math.abs(diff)} hours ${direction} you.`);
          }
        }
      } catch (e) {
        setTimeDiffText('Calculating timezone offsets...');
      }
    }
  }, [user, partner]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error('Display name cannot be empty');
      return;
    }

    try {
      await updateProfile({
        displayName,
        bio,
        location,
        timezone,
        favorites: {
          food: favoriteFood,
          movie: favoriteMovie,
          song: favoriteSong,
          place: favoritePlace
        }
      });
      toast.success('Profile details saved! 💾');
    } catch (e) {
      toast.error('Failed to update details');
    }
  };

  const handleSettingsSave = () => {
    toast.success('Notification preferences updated!');
  };

  const handleDeleteAccount = () => {
    const confirm = window.confirm('Are you absolutely sure you want to delete your Couple Space account? This action is permanent and deletes all shared data.');
    if (confirm) {
      toast.error('Account deletion not enabled in demo mode');
    }
  };

  // Mock Achievements
  const achievements = [
    { title: 'The Spark Met ✈️', desc: 'Successfully connected your Couple Space codes.', completed: true },
    { title: 'Daily Penpal 💌', desc: 'Exchange 5 love letters.', completed: true },
    { title: 'Lofi Workspace ☕', desc: 'Complete a Pomodoro study session together.', completed: true },
    { title: 'Memory Keeper 📸', desc: 'Upload 10 photos to the gallery.', completed: false }
  ];

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Profile & Settings</h2>
          <p className="text-gray-400 text-sm mt-1">Manage profile bio, customize themes, and check stats.</p>
        </div>
      </header>

      {/* TABS SELECTOR */}
      <div className="px-6 md:px-8 py-4 flex gap-1.5 border-b border-glass-border/10">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'profile' ? 'bg-accent-indigo text-white' : 'text-gray-400 hover:text-white'}`}
        >
          Customize Profile
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'settings' ? 'bg-accent-indigo text-white' : 'text-gray-400 hover:text-white'}`}
        >
          System Settings
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'stats' ? 'bg-accent-indigo text-white' : 'text-gray-400 hover:text-white'}`}
        >
          Relationship Dashboard
        </button>
      </div>

      {/* TAB SCENE CONTENT */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto max-w-4xl w-full mx-auto text-left">
        
        {/* VIEW: CUSTOMIZE PROFILE */}
        {activeTab === 'profile' && (
          <form onSubmit={handleProfileSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Profile Bio */}
              <GlassCard hoverable={false} className="border-glass-border flex flex-col gap-4">
                <h3 className="font-heading font-extrabold text-base text-white flex items-center gap-1.5">
                  <User className="w-4.5 h-4.5 text-accent-indigo" /> Bio & Location
                </h3>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400">Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400">Status / Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs text-white min-h-[80px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400">Timezone</label>
                  <input
                    type="text"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs text-white font-mono"
                  />
                </div>
              </GlassCard>

              {/* Favorites list */}
              <GlassCard hoverable={false} className="border-glass-border flex flex-col gap-4">
                <h3 className="font-heading font-extrabold text-base text-white flex items-center gap-1.5">
                  <Heart className="w-4.5 h-4.5 text-accent-rose" /> Favorite Things
                </h3>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400">Favorite Food</label>
                  <input
                    type="text"
                    value={favoriteFood}
                    onChange={(e) => setFavoriteFood(e.target.value)}
                    placeholder="e.g. Pasta 🍝"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400">Favorite Movie</label>
                  <input
                    type="text"
                    value={favoriteMovie}
                    onChange={(e) => setFavoriteMovie(e.target.value)}
                    placeholder="e.g. Interstellar 🚀"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400">Favorite Song</label>
                  <input
                    type="text"
                    value={favoriteSong}
                    onChange={(e) => setFavoriteSong(e.target.value)}
                    placeholder="e.g. Lover - Taylor Swift"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400">Favorite Place</label>
                  <input
                    type="text"
                    value={favoritePlace}
                    onChange={(e) => setFavoritePlace(e.target.value)}
                    placeholder="e.g. Central Park"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs text-white"
                  />
                </div>
              </GlassCard>

            </div>

            {/* Timezone difference compare banner */}
            {partner && (
              <div className="p-4.5 rounded-2xl bg-accent-indigo/10 border border-accent-indigo/35 text-xs text-gray-300 flex items-center gap-3">
                <Clock className="w-5 h-5 text-accent-indigo animate-pulse" />
                <div>
                  <span className="font-semibold text-white block">Timezone Offset Calculator</span>
                  <span className="text-[11px] text-gray-400 mt-0.5 block">{timeDiffText}</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="px-8 py-3.5 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] transition-transform text-xs shadow-lg shadow-accent-indigo/15 self-end"
            >
              Save Profile Details
            </button>
          </form>
        )}

        {/* VIEW: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="flex flex-col gap-6">
            
            {/* Notification preferences */}
            <GlassCard hoverable={false} className="border-glass-border flex flex-col gap-4">
              <h3 className="font-heading font-extrabold text-base text-white flex items-center gap-1.5">
                <Bell className="w-4.5 h-4.5 text-accent-indigo" /> Notification Center
              </h3>

              <div className="flex flex-col gap-3.5 mt-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs">
                    <p className="font-semibold text-white">Love Letters</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">Send browser notification on love letters received.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifLetters}
                    onChange={(e) => setNotifLetters(e.target.checked)}
                    className="rounded border-glass-border bg-white/5 text-accent-indigo w-4.5 h-4.5"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-glass-border/30 pt-3">
                  <div className="text-xs">
                    <p className="font-semibold text-white">Calendar Events</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">Notify when partner adds a movie night or trip flight date.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifCalendar}
                    onChange={(e) => setNotifCalendar(e.target.checked)}
                    className="rounded border-glass-border bg-white/5 text-accent-indigo w-4.5 h-4.5"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-glass-border/30 pt-3">
                  <div className="text-xs">
                    <p className="font-semibold text-white">Focus Session ticks</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">Send alerts when Pomodoro focus timer finishes.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifFocus}
                    onChange={(e) => setNotifFocus(e.target.checked)}
                    className="rounded border-glass-border bg-white/5 text-accent-indigo w-4.5 h-4.5"
                  />
                </div>
              </div>

              <button
                onClick={handleSettingsSave}
                className="px-6 py-2.5 bg-accent-indigo rounded-xl text-white font-bold hover:bg-accent-blue transition-colors text-xs self-start mt-2"
              >
                Save Preferences
              </button>
            </GlassCard>

            {/* DANGER AREA */}
            <GlassCard hoverable={false} className="border-rose-500/25 bg-rose-500/5 flex flex-col gap-4">
              <h3 className="font-heading font-extrabold text-base text-rose-400 flex items-center gap-1.5">
                <ShieldAlert className="w-5 h-5 text-rose-500" /> Danger Settings
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Deleting your account will erase your Couple Space connection code, remove all notes, letters, timeline milestones, and gallery photos from local storage and firestore permanently.
              </p>
              
              <button
                onClick={handleDeleteAccount}
                className="px-6 py-3 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-bold rounded-xl text-xs flex items-center gap-1.5 self-start mt-2"
              >
                <Trash2 className="w-4 h-4" /> Delete Couple Space
              </button>
            </GlassCard>

          </div>
        )}

        {/* VIEW: STATS & ACHIEVEMENTS */}
        {activeTab === 'stats' && (
          <div className="flex flex-col gap-6">
            
            {/* Numeric Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white/5 border border-glass-border rounded-2xl">
                <Flame className="w-5 h-5 text-amber-500 mb-1" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Sync Streak</span>
                <p className="text-lg font-bold text-white mt-1">15 Days</p>
              </div>
              <div className="p-4 bg-white/5 border border-glass-border rounded-2xl">
                <Heart className="w-5 h-5 text-rose-500 mb-1" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Letters Saved</span>
                <p className="text-lg font-bold text-white mt-1">4 Letters</p>
              </div>
              <div className="p-4 bg-white/5 border border-glass-border rounded-2xl">
                <Globe className="w-5 h-5 text-accent-cyan mb-1" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Memories Logged</span>
                <p className="text-lg font-bold text-white mt-1">3 Photos</p>
              </div>
              <div className="p-4 bg-white/5 border border-glass-border rounded-2xl">
                <BarChart3 className="w-5 h-5 text-accent-indigo mb-1" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Focus Minutes</span>
                <p className="text-lg font-bold text-white mt-1">120 Mins</p>
              </div>
            </div>

            {/* Achievements checklist */}
            <GlassCard hoverable={false} className="border-glass-border">
              <h3 className="font-heading font-extrabold text-base text-white mb-4 flex items-center gap-1.5">
                <Trophy className="w-5 h-5 text-amber-500 animate-pulse" /> Achievements Dashboard
              </h3>

              <div className="flex flex-col gap-3 mt-2">
                {achievements.map((ach, idx) => (
                  <div 
                    key={idx}
                    className={`p-3.5 rounded-xl border flex items-center justify-between ${
                      ach.completed 
                        ? 'bg-emerald-500/5 border-emerald-500/10 text-white' 
                        : 'bg-white/5 border-glass-border text-gray-500'
                    }`}
                  >
                    <div className="text-left">
                      <p className={`text-xs font-bold ${ach.completed ? 'text-white' : 'text-gray-400'}`}>{ach.title}</p>
                      <p className="text-[10px] text-gray-400 mt-1">{ach.desc}</p>
                    </div>

                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      ach.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-glass-border text-transparent'
                    }`}>
                      <span className="text-[10px] font-bold">✓</span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

          </div>
        )}

      </div>
    </div>
  );
};
export default ProfileSettingsPage;

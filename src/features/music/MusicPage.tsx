import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/db';
import { SongItem } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Music, Plus, Trash2, X, Play, Headphones, 
  ExternalLink, Sparkles, AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const MusicPage: React.FC = () => {
  const [songs, setSongs] = useState<SongItem[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [isPlayingSim, setIsPlayingSim] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<'chill' | 'romantic' | 'dance' | 'sad' | 'other'>('chill');

  const categories = [
    { value: 'chill', label: 'Chill & Study' },
    { value: 'romantic', label: 'Our Romantic Jams' },
    { value: 'dance', label: 'Dance & Upbeat' },
    { value: 'sad', label: 'Missing You' },
    { value: 'other', label: 'Other Favorites' }
  ];

  const loadSongs = () => {
    setSongs(dbService.getPlaylist());
  };

  useEffect(() => {
    loadSongs();

    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'MUSIC_UPDATED') {
        loadSongs();
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !artist.trim()) {
      toast.error('Please enter song title and artist');
      return;
    }

    dbService.savePlaylistSong({
      title,
      artist,
      url: url.trim() || undefined,
      category
    });

    toast.success('Song added to playlist! 🎵');
    
    // Reset Form
    setTitle('');
    setArtist('');
    setUrl('');
    setCategory('chill');
    setAddModalOpen(false);
    loadSongs();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.deletePlaylistSong(id);
    loadSongs();
    toast.success('Song removed');
  };

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Music Hub</h2>
          <p className="text-gray-400 text-sm mt-1">Shared playlists, favorite tracks, and Spotify embeds.</p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan text-white hover:scale-105 transition-all flex items-center gap-1.5 shadow-lg shadow-accent-indigo/25 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" /> Share Song
        </button>
      </header>

      {/* INNER GRID */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 md:p-8 overflow-y-auto">
        
        {/* LEFT COLUMN: SPOTIFY EMBED & VISUALIZER */}
        <div className="lg:col-span-1 flex flex-col gap-6 text-left">
          
          {/* Spotify Placeholder Embed */}
          <GlassCard hoverable={false} className="border-glass-border p-5">
            <div className="flex items-center gap-2 mb-4">
              <Headphones className="w-5 h-5 text-emerald-400" />
              <h3 className="font-heading font-extrabold text-base text-white">Lofi Study Playlist</h3>
            </div>
            
            {/* Spotify Iframe */}
            <div className="rounded-2xl overflow-hidden border border-glass-border bg-black/40 h-[352px] relative">
              <iframe 
                src="https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator&theme=0" 
                width="100%" 
                height="100%" 
                frameBorder="0" 
                allowFullScreen={false} 
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
                loading="lazy"
                title="Lofi Spotify Embed"
                className="opacity-95"
              />
            </div>
          </GlassCard>

          {/* AUDIO VISUALIZER SIMULATOR */}
          <GlassCard hoverable={false} className="border-glass-border p-5 bg-gradient-to-br from-accent-indigo/10 to-transparent">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Music className="w-5 h-5 text-accent-indigo" />
                <h3 className="font-heading font-extrabold text-sm text-white">Visualizer Simulator</h3>
              </div>
              
              <button 
                onClick={() => {
                  setIsPlayingSim(!isPlayingSim);
                  toast.success(isPlayingSim ? 'Visualizer paused' : 'Visualizer active! 🔊');
                }}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${isPlayingSim ? 'bg-accent-indigo text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
              >
                {isPlayingSim ? 'Pause' : 'Sync Play'}
              </button>
            </div>

            {/* Visualizer bars */}
            <div className="h-16 flex items-end justify-center gap-1 bg-black/35 rounded-xl border border-glass-border p-3 overflow-hidden">
              {Array.from({ length: 24 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1.5 bg-gradient-to-t from-accent-indigo via-accent-blue to-accent-cyan rounded-t"
                  style={{ height: '10%' }}
                  animate={isPlayingSim ? {
                    height: ['15%', `${35 + Math.random() * 65}%`, '20%', `${40 + Math.random() * 60}%`, '15%']
                  } : {
                    height: '15%'
                  }}
                  transition={isPlayingSim ? {
                    duration: 0.8 + Math.random() * 0.5,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  } : {}}
                />
              ))}
            </div>
            <p className="text-[10px] text-gray-500 mt-3 text-center leading-normal">
              Simulate real-time synced music playback bars. Click "Sync Play" to animate.
            </p>
          </GlassCard>

        </div>

        {/* RIGHT COLUMN: SONGS LIST */}
        <div className="lg:col-span-2 flex flex-col gap-4 text-left">
          
          <GlassCard hoverable={false} className="border-glass-border flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-heading font-black text-xl text-white">
                  Shared Tracks
                </h3>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Favorite Jams
                </span>
              </div>

              {/* Songs listing */}
              <div className="flex flex-col gap-3 overflow-y-auto max-h-[480px] pr-1">
                {songs.length > 0 ? (
                  songs.map(s => (
                    <div 
                      key={s.id}
                      className="p-4 rounded-2xl border border-glass-border bg-white/5 flex items-center justify-between group hover:border-glass-border-hover transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-accent-indigo/10 border border-accent-indigo/20 flex items-center justify-center flex-shrink-0">
                          <Play className="w-4 h-4 text-accent-indigo fill-accent-indigo" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-white truncate leading-tight">{s.title}</h4>
                          <p className="text-xs text-gray-400 truncate mt-1">{s.artist} {s.album ? `• ${s.album}` : ''}</p>
                          <span className="inline-block px-2 py-0.5 mt-2 bg-white/5 border border-glass-border rounded text-[9px] font-bold text-accent-cyan uppercase tracking-wider font-mono">
                            {s.category}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {s.url && (
                          <a 
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-white/5 border border-glass-border hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <button 
                          onClick={(e) => handleDelete(s.id, e)}
                          className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-2">
                    <AlertCircle className="w-10 h-10 opacity-30 text-accent-indigo" />
                    <span className="text-sm font-semibold">No songs shared yet</span>
                    <button onClick={() => setAddModalOpen(true)} className="text-xs text-accent-indigo hover:underline mt-1">Add first song</button>
                  </div>
                )}
              </div>
            </div>
            
            <div className="border-t border-glass-border/30 pt-4 mt-6 text-[10px] text-gray-500 uppercase tracking-widest font-semibold flex justify-between">
              <span>Synchronized Hub</span>
              <span>Total tracks: {songs.length}</span>
            </div>
          </GlassCard>
        </div>

      </div>

      {/* SHARE SONG MODAL */}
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

              <h3 className="font-heading font-bold text-xl mb-4 text-white">Share Song Jam</h3>
              
              <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
                
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Song Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Lover"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Artist */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Artist</label>
                  <input
                    type="text"
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    placeholder="e.g. Taylor Swift"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Song URL */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Song Link (Spotify, YouTube, etc.)</label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="e.g. https://open.spotify.com/track/..."
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs font-mono"
                  />
                </div>

                {/* Category Selection */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Category Mood</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                  >
                    {categories.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 mt-2 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] active:scale-95 transition-all text-xs"
                >
                  Share to Playlist
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

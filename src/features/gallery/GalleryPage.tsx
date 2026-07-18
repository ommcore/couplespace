import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { Memory } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Image, Plus, Star, Heart, Calendar, Trash2, Maximize2, 
  FolderPlus, Filter, X, Film, Sparkles 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const GalleryPage: React.FC = () => {
  const { user } = useAuth();
  
  const [memories, setMemories] = useState<Memory[]>([]);
  const [activeAlbum, setActiveAlbum] = useState('All');
  const [lightboxMemory, setLightboxMemory] = useState<Memory | null>(null);
  
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [newAlbumModalOpen, setNewAlbumModalOpen] = useState(false);

  // Form states for upload
  const [caption, setCaption] = useState('');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [albumName, setAlbumName] = useState('General');
  const [dateStr, setDateStr] = useState(new Date().toISOString().substring(0, 10));

  // Albums list
  const [albums, setAlbums] = useState<string[]>(['All', 'General', 'Summer 2024', 'London Winter', 'Paris Valentine']);
  const [customAlbumName, setCustomAlbumName] = useState('');

  const loadMemories = () => {
    const list = dbService.getMemories();
    setMemories(list);

    // Extract unique albums
    const unique = new Set(['All', 'General']);
    list.forEach(m => {
      if (m.album) unique.add(m.album);
    });
    setAlbums(Array.from(unique));
  };

  useEffect(() => {
    loadMemories();

    // Subscribe to updates
    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'GALLERY_UPDATED') {
        loadMemories();
      }
    });

    return () => unsubscribe();
  }, []);

  // Handle local image file selection and encode to base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit for simulated LocalStorage (keep base64 small)
    if (file.size > 800000) {
      toast.error('File size too large for demo mode. Please upload an image under 800KB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoBase64) {
      toast.error('Please select a photo');
      return;
    }
    if (!caption.trim()) {
      toast.error('Please enter a caption');
      return;
    }

    dbService.saveMemory({
      caption,
      photoUrl: photoBase64,
      album: albumName,
      date: dateStr,
      likes: [],
      favorite: false
    });

    toast.success('Memory uploaded successfully! 📸');
    
    // Reset Form & Close
    setCaption('');
    setPhotoBase64('');
    setAlbumName('General');
    setDateStr(new Date().toISOString().substring(0, 10));
    setUploadModalOpen(false);
    loadMemories();
  };

  const handleCreateAlbum = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAlbumName.trim()) {
      toast.error('Please enter an album name');
      return;
    }
    if (albums.includes(customAlbumName.trim())) {
      toast.error('Album already exists');
      return;
    }

    setAlbums(prev => [...prev, customAlbumName.trim()]);
    setAlbumName(customAlbumName.trim());
    setCustomAlbumName('');
    setNewAlbumModalOpen(false);
    toast.success('New album category added!');
  };

  const handleToggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    dbService.toggleMemoryLike(id, user.uid);
    loadMemories();
  };

  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.toggleMemoryFavorite(id);
    loadMemories();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.deleteMemory(id);
    setLightboxMemory(null);
    loadMemories();
    toast.success('Memory deleted');
  };

  // Filter memories
  const filteredMemories = memories.filter(m => activeAlbum === 'All' || m.album === activeAlbum);

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Memory Gallery</h2>
          <p className="text-gray-400 text-sm mt-1">A shared drawer for your photos, videos, and vacations.</p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={() => setNewAlbumModalOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/5 border border-glass-border hover:bg-white/10 transition-all flex items-center gap-1.5"
          >
            <FolderPlus className="w-4 h-4 text-accent-cyan" /> New Album
          </button>
          <button
            onClick={() => setUploadModalOpen(true)}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan text-white hover:scale-105 transition-all flex items-center gap-1.5 shadow-lg shadow-accent-indigo/25"
          >
            <Plus className="w-4.5 h-4.5" /> Upload Photo
          </button>
        </div>
      </header>

      {/* ALBUMS FILTER BAR */}
      <div className="px-6 md:px-8 py-4 flex items-center gap-2 overflow-x-auto max-w-full text-left">
        <Filter className="w-4 h-4 text-gray-500 flex-shrink-0" />
        <div className="flex gap-1.5">
          {albums.map(a => (
            <button
              key={a}
              onClick={() => setActiveAlbum(a)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors flex-shrink-0 ${activeAlbum === a ? 'bg-accent-indigo text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* MASONRY GRID GALLERY */}
      <div className="flex-1 px-6 md:px-8 py-4 overflow-y-auto">
        {filteredMemories.length > 0 ? (
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-6 space-y-6 [column-fill:_balance] text-left">
            {filteredMemories.map((m, idx) => (
              <motion.div
                key={m.id}
                onClick={() => setLightboxMemory(m)}
                className="break-inside-avoid relative glass-panel rounded-[24px] overflow-hidden border border-glass-border cursor-pointer group shadow-lg hover:border-glass-border-hover"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
              >
                {/* Photo Image */}
                <img 
                  src={m.photoUrl} 
                  alt={m.caption} 
                  className="w-full h-auto object-cover max-h-[360px] transition-transform duration-500 group-hover:scale-[1.02]"
                  loading="lazy"
                />

                {/* Overlays on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4.5">
                  {/* Top icons */}
                  <div className="flex justify-between items-center">
                    <span className="px-2 py-0.5 rounded bg-black/50 border border-glass-border text-[9px] font-bold text-accent-cyan tracking-wider uppercase">
                      {m.album}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={(e) => handleToggleFavorite(m.id, e)}
                        className="p-1 rounded bg-black/45 border border-glass-border text-white hover:text-amber-500"
                      >
                        <Star className={`w-3.5 h-3.5 ${m.favorite ? 'text-amber-500 fill-amber-500' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Caption & Likes */}
                  <div>
                    <p className="text-xs text-gray-200 font-semibold leading-relaxed line-clamp-2 italic">
                      "{m.caption}"
                    </p>
                    <div className="flex justify-between items-center border-t border-white/10 pt-2 mt-3 text-[10px] text-gray-400 font-semibold">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {m.date}</span>
                      
                      {/* Like button */}
                      <button 
                        onClick={(e) => handleToggleLike(m.id, e)}
                        className={`flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 transition-all ${user && m.likes.includes(user.uid) ? 'text-rose-500' : 'text-gray-300'}`}
                      >
                        <Heart className="w-3 h-3 fill-current" />
                        <span>{m.likes.length}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-24 flex flex-col items-center justify-center text-gray-500 gap-2">
            <Image className="w-12 h-12 opacity-30 text-accent-indigo" />
            <span className="text-sm font-semibold">No memories in this album</span>
            <p className="text-xs text-gray-400">Click upload photo to add a new memory card.</p>
          </div>
        )}
      </div>

      {/* LIGHTBOX OVERLAY VIEWER */}
      <AnimatePresence>
        {lightboxMemory && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="w-full max-w-4xl relative flex flex-col items-center justify-center">
              
              {/* Close Button */}
              <button 
                onClick={() => setLightboxMemory(null)}
                className="absolute top-[-40px] right-0 p-2 rounded-full bg-white/5 border border-glass-border hover:bg-white/10 text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="glass-panel border border-glass-border rounded-[28px] overflow-hidden max-h-[80vh] flex flex-col md:flex-row max-w-3xl">
                
                {/* Photo side */}
                <div className="flex-1 bg-black/45 flex items-center justify-center overflow-hidden">
                  <img 
                    src={lightboxMemory.photoUrl} 
                    alt="Expanded memory" 
                    className="max-w-full max-h-[50vh] md:max-h-[70vh] object-contain"
                  />
                </div>

                {/* Details side */}
                <div className="w-full md:w-72 p-6 flex flex-col justify-between text-left border-t md:border-t-0 md:border-l border-glass-border bg-[#121826]/70">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-accent-indigo/15 border border-accent-indigo/35 text-[9px] font-bold text-accent-indigo tracking-wider uppercase font-mono">
                      {lightboxMemory.album}
                    </span>
                    <p className="text-sm text-gray-200 mt-4 leading-relaxed italic">
                      "{lightboxMemory.caption}"
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-3 font-semibold">
                      <Calendar className="w-3.5 h-3.5 text-accent-indigo" />
                      <span>{lightboxMemory.date}</span>
                    </div>
                  </div>

                  <div className="border-t border-glass-border pt-4 mt-6 flex justify-between items-center">
                    {/* Likes */}
                    <button 
                      onClick={(e) => handleToggleLike(lightboxMemory.id, e)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all text-xs font-semibold ${user && lightboxMemory.likes.includes(user.uid) ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-white/5 border-glass-border text-gray-300'}`}
                    >
                      <Heart className="w-4 h-4 fill-current" />
                      <span>{lightboxMemory.likes.length} Likes</span>
                    </button>

                    {/* Delete */}
                    <button 
                      onClick={(e) => handleDelete(lightboxMemory.id, e)}
                      className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UPLOAD PHOTO MODAL */}
      <AnimatePresence>
        {uploadModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-6">
            <motion.div 
              className="w-full max-w-md bg-background-secondary border border-glass-border rounded-[32px] p-6 text-left shadow-2xl relative"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              {/* Close */}
              <button 
                onClick={() => setUploadModalOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-full bg-white/5 border border-glass-border hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-heading font-bold text-xl mb-4 text-white">Upload New Memory</h3>
              
              <form onSubmit={handleUploadSubmit} className="flex flex-col gap-4">
                
                {/* Photo File Picker */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Choose Photo</label>
                  <div className="border-2 border-dashed border-glass-border hover:border-accent-indigo rounded-2xl p-6 text-center cursor-pointer transition-colors relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    {photoBase64 ? (
                      <div className="flex items-center justify-center gap-3">
                        <img src={photoBase64} alt="Preview" className="w-12 h-12 object-cover rounded-xl border border-glass-border" />
                        <span className="text-xs text-emerald-400 font-semibold">Image selected! Click to change</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-gray-400">
                        <Image className="w-8 h-8 text-accent-indigo" />
                        <span className="text-xs font-semibold">Drag & drop or click to browse</span>
                        <span className="text-[10px] text-gray-500">Supports JPG, PNG, GIF (Max 800KB)</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Caption */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Memory Caption</label>
                  <input
                    type="text"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="e.g. Sunset hike in the canyon"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Album & Date row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-400 px-1">Select Album</label>
                    <select
                      value={albumName}
                      onChange={(e) => setAlbumName(e.target.value)}
                      className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                    >
                      {albums.filter(a => a !== 'All').map(a => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-400 px-1">Memory Date</label>
                    <input
                      type="date"
                      value={dateStr}
                      onChange={(e) => setDateStr(e.target.value)}
                      className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 mt-2 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] active:scale-95 transition-all text-xs"
                >
                  Upload Memory
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* NEW ALBUM MODAL */}
      <AnimatePresence>
        {newAlbumModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-6">
            <motion.div 
              className="w-full max-w-sm bg-background-secondary border border-glass-border rounded-[32px] p-6 text-left shadow-2xl relative"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <button 
                onClick={() => setNewAlbumModalOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-full bg-white/5 border border-glass-border hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-heading font-bold text-lg mb-4 text-white">Create New Album</h3>
              
              <form onSubmit={handleCreateAlbum} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Album Category Name</label>
                  <input
                    type="text"
                    value={customAlbumName}
                    onChange={(e) => setCustomAlbumName(e.target.value)}
                    placeholder="e.g. Summer Vacation 2026"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-accent-indigo rounded-xl text-white font-bold hover:bg-accent-blue transition-colors text-xs"
                >
                  Create Album
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/db';
import { WatchlistItem } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Film, Plus, Trash2, X, Star, Eye, Tv, Sparkles, AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const MoviesPage: React.FC = () => {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<'watchlist' | 'completed'>('watchlist');

  // Form states
  const [title, setTitle] = useState('');
  const [type, setType] = useState<WatchlistItem['type']>('movie');
  const [watchTogether, setWatchTogether] = useState(true);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  const loadItems = () => {
    setItems(dbService.getWatchlist());
  };

  useEffect(() => {
    loadItems();

    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'MOVIES_UPDATED') {
        loadItems();
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    dbService.saveWatchlistItem({
      id: '',
      title,
      type,
      watchTogether,
      rating: activeTab === 'completed' ? rating : 0,
      review: review.trim() || undefined,
      status: activeTab,
      addedBy: ''
    });

    toast.success(activeTab === 'watchlist' ? 'Added to movie watchlist! 🍿' : 'Logged to completed movies!');
    
    // Reset Form
    setTitle('');
    setType('movie');
    setWatchTogether(true);
    setRating(0);
    setReview('');
    setAddModalOpen(false);
    loadItems();
  };

  const handleStatusToggle = (id: string) => {
    dbService.toggleWatchlistItemStatus(id);
    loadItems();
    toast.success('Watchlist status updated');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.deleteWatchlistItem(id);
    loadItems();
    toast.success('Watchlist item removed');
  };

  // Filter items
  const filteredItems = items.filter(i => {
    const matchesTab = i.status === activeTab;
    const matchesFilter = activeFilter === 'All' || i.type === activeFilter;
    return matchesTab && matchesFilter;
  });

  const getTypeIcon = (typeVal: string) => {
    switch (typeVal) {
      case 'series':
        return <Tv className="w-4 h-4 text-accent-indigo" />;
      case 'anime':
        return <Sparkles className="w-4 h-4 text-accent-cyan" />;
      default:
        return <Film className="w-4 h-4 text-accent-blue" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Movie Watchlist</h2>
          <p className="text-gray-400 text-sm mt-1">Plan movie nights, watch series together, and archive reviews.</p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan text-white hover:scale-105 transition-all flex items-center gap-1.5 shadow-lg shadow-accent-indigo/25 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" /> Add Title
        </button>
      </header>

      {/* TABS & FILTERS BAR */}
      <div className="px-6 md:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/10">
        
        {/* Watchlist vs Completed Tabs */}
        <div className="flex gap-1.5 bg-white/5 border border-glass-border rounded-xl p-1 self-start">
          <button
            onClick={() => setActiveTab('watchlist')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'watchlist' ? 'bg-accent-indigo text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Watchlist
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'completed' ? 'bg-accent-indigo text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Completed / Reviews
          </button>
        </div>

        {/* Type Filter */}
        <div className="flex gap-1 overflow-x-auto max-w-full">
          {['All', 'movie', 'series', 'anime'].map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold uppercase transition-colors ${activeFilter === f ? 'bg-white/10 text-white border border-white/20' : 'bg-transparent text-gray-500 hover:text-gray-300'}`}
            >
              {f === 'movie' ? 'Movies' : f === 'series' ? 'Series' : f === 'anime' ? 'Anime' : f}
            </button>
          ))}
        </div>
      </div>

      {/* ITEMS LIST */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {filteredItems.map(item => (
              <GlassCard 
                key={item.id}
                hoverable={false}
                className="flex flex-col justify-between p-6 border-glass-border h-[220px]"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="p-1 rounded bg-white/5 border border-glass-border inline-flex items-center">
                      {getTypeIcon(item.type)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {item.watchTogether && (
                        <span className="px-2 py-0.5 rounded bg-accent-indigo/10 border border-accent-indigo/35 text-[9px] font-bold text-accent-indigo uppercase">Watch Together</span>
                      )}
                      <button 
                        onClick={(e) => handleDelete(item.id, e)}
                        className="p-1.5 text-gray-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-heading font-extrabold text-base text-white truncate leading-tight">
                    {item.title}
                  </h3>

                  {item.review && (
                    <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">
                      "{item.review}"
                    </p>
                  )}

                  {/* Completed star ratings */}
                  {item.status === 'completed' && item.rating > 0 && (
                    <div className="flex gap-0.5 mt-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-3.5 h-3.5 ${i < item.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-600'}`} 
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-glass-border/30 pt-3 flex justify-between items-center text-xs text-gray-400 mt-4">
                  <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">
                    {item.type}
                  </span>
                  
                  {/* Status Toggle CTA */}
                  <button
                    onClick={() => handleStatusToggle(item.id)}
                    className="text-xs text-accent-indigo hover:text-white font-semibold flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> 
                    {item.status === 'watchlist' ? 'Watch Complete' : 'Move back'}
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <div className="py-24 flex flex-col items-center justify-center text-gray-500 gap-2">
            <AlertCircle className="w-12 h-12 opacity-35 text-accent-indigo" />
            <span className="text-sm font-semibold">Watchlist category is empty</span>
            <p className="text-xs text-gray-400">Click Add Title to populate list.</p>
          </div>
        )}
      </div>

      {/* ADD TITLE MODAL */}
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

              <h3 className="font-heading font-bold text-xl mb-4 text-white">Add Show Watchlist</h3>
              
              <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
                
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Show/Movie Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Reply 1988 📺"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Show Type */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Genre Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="movie">🎬 Movie</option>
                    <option value="series">📺 Series</option>
                    <option value="anime">✨ Anime</option>
                  </select>
                </div>

                {/* Watch together Checkbox */}
                <div className="flex items-center gap-2 px-1">
                  <input
                    type="checkbox"
                    id="watchTogether"
                    checked={watchTogether}
                    onChange={(e) => setWatchTogether(e.target.checked)}
                    className="rounded border-glass-border bg-white/5 text-accent-indigo focus:ring-0 w-4 h-4"
                  />
                  <label htmlFor="watchTogether" className="text-xs text-gray-400 select-none cursor-pointer">
                    We should watch this together
                  </label>
                </div>

                {/* Completed Details: Rating and Review */}
                {activeTab === 'completed' && (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-400 px-1">Rating (1-5 stars)</label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(stars => (
                          <button
                            key={stars}
                            type="button"
                            onClick={() => setRating(stars)}
                            className="p-1 text-gray-400 hover:text-amber-500"
                          >
                            <Star className={`w-5 h-5 ${stars <= rating ? 'text-amber-500 fill-amber-500' : 'text-gray-600'}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-400 px-1">Our review / note</label>
                      <input
                        type="text"
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                        placeholder="What did you think of it?"
                        className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                      />
                    </div>
                  </>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 mt-2 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] active:scale-95 transition-all text-xs"
                >
                  Save Title
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

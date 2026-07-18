import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/db';
import { BucketListItem } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  CheckSquare, Plus, Trash2, X, Compass, 
  MapPin, Flag, Trophy, AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const BucketListPage: React.FC = () => {
  const [items, setItems] = useState<BucketListItem[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<BucketListItem['category']>('experiences');
  const [priority, setPriority] = useState<BucketListItem['priority']>('medium');

  const categories = [
    { value: 'places', label: 'Places to Visit', icon: MapPin },
    { value: 'goals', label: 'Goals Together', icon: Trophy },
    { value: 'experiences', label: 'Experiences', icon: Compass },
    { value: 'other', label: 'Other', icon: CheckSquare }
  ];

  const loadItems = () => {
    setItems(dbService.getBucketList());
  };

  useEffect(() => {
    loadItems();

    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'BUCKET_LIST_UPDATED') {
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

    dbService.saveBucketListItem({
      id: '',
      title,
      description: description.trim() || undefined,
      category,
      priority,
      completed: false
    });

    toast.success('Added to our bucket list! 🏔️');
    
    // Reset Form
    setTitle('');
    setDescription('');
    setCategory('experiences');
    setPriority('medium');
    setAddModalOpen(false);
    loadItems();
  };

  const handleToggle = (id: string) => {
    dbService.toggleBucketListItem(id);
    loadItems();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.deleteBucketListItem(id);
    loadItems();
    toast.success('Item removed');
  };

  // Calculate progress details
  const totalItems = items.length;
  const completedItems = items.filter(i => i.completed).length;
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Filter items
  const filteredItems = items.filter(i => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Completed') return i.completed;
    if (activeFilter === 'Incomplete') return !i.completed;
    return i.category === activeFilter;
  });

  const getPriorityBadge = (prio: string) => {
    switch (prio) {
      case 'high':
        return <span className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/30 text-[9px] font-bold text-rose-400 uppercase">High</span>;
      case 'medium':
        return <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-[9px] font-bold text-amber-400 uppercase">Medium</span>;
      default:
        return <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-[9px] font-bold text-blue-400 uppercase">Low</span>;
    }
  };

  const getCategoryIcon = (cat: string) => {
    const matched = categories.find(c => c.value === cat);
    if (matched) {
      const Icon = matched.icon;
      return <Icon className="w-4 h-4 text-accent-indigo" />;
    }
    return <Compass className="w-4 h-4 text-accent-indigo" />;
  };

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Bucket List</h2>
          <p className="text-gray-400 text-sm mt-1">Shared adventures, career goals, and dreams to achieve together.</p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan text-white hover:scale-105 transition-all flex items-center gap-1.5 shadow-lg shadow-accent-indigo/25 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" /> Add Goal
        </button>
      </header>

      {/* CORE WRAPPER */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-6 md:p-8 overflow-y-auto">
        
        {/* LEFT COLUMN: PROGRESS METER */}
        <div className="lg:col-span-1 flex flex-col gap-4 text-left">
          <GlassCard hoverable={false} className="border-glass-border bg-gradient-to-br from-accent-indigo/15 to-transparent">
            <h3 className="font-heading font-extrabold text-base text-white mb-4">Adventure Progress</h3>
            
            {/* Circular or linear progress */}
            <div className="flex flex-col gap-2 mt-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-gray-400">Goals Completed</span>
                <span className="text-accent-cyan">{completedItems} / {totalItems}</span>
              </div>
              
              {/* Progress bar */}
              <div className="w-full h-3 bg-white/5 rounded-full border border-glass-border overflow-hidden mt-1.5">
                <motion.div 
                  className="h-full bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan"
                  style={{ width: `${progressPercent}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
              <span className="text-[10px] text-gray-500 mt-2 font-mono">{progressPercent}% of our bucket list checked off.</span>
            </div>
          </GlassCard>

          {/* FILTERS */}
          <GlassCard hoverable={false} className="border-glass-border">
            <h3 className="font-heading font-extrabold text-xs text-gray-400 tracking-wider uppercase mb-3">Filters</h3>
            <div className="flex flex-col gap-1.5">
              {['All', 'Incomplete', 'Completed', 'places', 'goals', 'experiences'].map(filterVal => {
                const label = filterVal === 'places' ? 'Places to Visit' : 
                              filterVal === 'goals' ? 'Goals Together' : 
                              filterVal === 'experiences' ? 'Experiences' : filterVal;
                return (
                  <button
                    key={filterVal}
                    onClick={() => setActiveFilter(filterVal)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors flex items-center justify-between ${activeFilter === filterVal ? 'bg-accent-indigo text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                  >
                    <span>{label}</span>
                    {activeFilter === filterVal && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </button>
                );
              })}
            </div>
          </GlassCard>
        </div>

        {/* RIGHT COLUMN: ITEMS LIST */}
        <div className="lg:col-span-3 flex flex-col gap-4 text-left">
          
          <GlassCard hoverable={false} className="border-glass-border flex-1 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-heading font-black text-xl text-white">
                  Our Shared List
                </h3>
              </div>

              {/* Items listing */}
              <div className="flex flex-col gap-3 overflow-y-auto max-h-[460px] pr-1">
                {filteredItems.length > 0 ? (
                  filteredItems.map(item => (
                    <div 
                      key={item.id}
                      onClick={() => handleToggle(item.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-colors flex items-center justify-between group ${item.completed ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-white/5 border-glass-border hover:border-glass-border-hover'}`}
                    >
                      <div className="flex gap-3.5 items-center min-w-0">
                        {/* Custom checkbox */}
                        <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-colors ${item.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-glass-border bg-black/25 group-hover:border-accent-indigo'}`}>
                          {item.completed && <span className="text-[10px] font-bold">✓</span>}
                        </div>
                        
                        <div className="min-w-0">
                          <h4 className={`text-sm font-bold truncate leading-tight ${item.completed ? 'text-gray-500 line-through' : 'text-white'}`}>{item.title}</h4>
                          {item.description && <p className="text-xs text-gray-400 truncate mt-1">{item.description}</p>}
                          <div className="flex gap-2 items-center mt-2.5">
                            <span className="p-1 rounded bg-white/5 border border-glass-border inline-flex items-center">
                              {getCategoryIcon(item.category)}
                            </span>
                            {getPriorityBadge(item.priority)}
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={(e) => handleDelete(item.id, e)}
                        className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-2">
                    <AlertCircle className="w-10 h-10 opacity-30 text-accent-indigo" />
                    <span className="text-sm font-semibold">No items match filters</span>
                    <p className="text-xs text-gray-400">Click Add Goal to expand the list.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-glass-border/30 pt-4 mt-6 text-[10px] text-gray-500 uppercase tracking-widest font-semibold flex justify-between">
              <span>Goal Syncing Active</span>
              <span>Total: {totalItems} • Done: {completedItems}</span>
            </div>
          </GlassCard>
        </div>

      </div>

      {/* ADD GOAL MODAL */}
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

              <h3 className="font-heading font-bold text-xl mb-4 text-white">Add Bucket List Goal</h3>
              
              <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
                
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Goal / Place Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Scuba dive in Australia 🐠"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Details (Optional)</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Visit Great Barrier Reef in winter"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Category & Priority Row */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Category */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-400 px-1">Category</label>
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

                  {/* Priority */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-400 px-1">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                    >
                      <option value="high">🔥 High</option>
                      <option value="medium">⚡ Medium</option>
                      <option value="low">🌊 Low</option>
                    </select>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 mt-2 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] active:scale-95 transition-all text-xs"
                >
                  Add Goal Item
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

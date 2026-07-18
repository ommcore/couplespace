import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/db';
import { Milestone } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Sparkles, Heart, Phone, Plane, Gift, Star, Calendar, 
  Trash2, Plus, X, GitCommit 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const TimelinePage: React.FC = () => {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<'date' | 'call' | 'anniversary' | 'trip' | 'birthday' | 'custom'>('custom');

  const categories = [
    { value: 'anniversary', label: 'Anniversary', icon: Sparkles, color: 'text-pink-500 bg-pink-500/10 border-pink-500/30' },
    { value: 'date', label: 'First Date', icon: Heart, color: 'text-rose-500 bg-rose-500/10 border-rose-500/30' },
    { value: 'call', label: 'First Call', icon: Phone, color: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30' },
    { value: 'trip', label: 'First Trip', icon: Plane, color: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/30' },
    { value: 'birthday', label: 'Birthday', icon: Gift, color: 'text-amber-500 bg-amber-500/10 border-amber-500/30' },
    { value: 'custom', label: 'Custom Milestone', icon: Star, color: 'text-purple-400 bg-purple-400/10 border-purple-400/30' }
  ];

  const loadMilestones = () => {
    setMilestones(dbService.getMilestones());
  };

  useEffect(() => {
    loadMilestones();

    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'TIMELINE_UPDATED') {
        loadMilestones();
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !description.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    dbService.saveMilestone({
      id: '',
      title,
      description,
      date,
      category
    });

    toast.success('Milestone added to your timeline! 🎉');
    
    // Reset Form
    setTitle('');
    setDescription('');
    setDate('');
    setCategory('custom');
    setAddModalOpen(false);
    loadMilestones();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.deleteMilestone(id);
    loadMilestones();
    toast.success('Milestone removed');
  };

  const getIcon = (cat: string) => {
    const matched = categories.find(c => c.value === cat);
    if (matched) {
      const IconComp = matched.icon;
      return <IconComp className="w-5 h-5" />;
    }
    return <Star className="w-5 h-5" />;
  };

  const getCategoryStyles = (cat: string) => {
    const matched = categories.find(c => c.value === cat);
    return matched ? matched.color : 'text-purple-400 bg-purple-400/10 border-purple-400/30';
  };

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Relationship Timeline</h2>
          <p className="text-gray-400 text-sm mt-1">A vertical catalog of our milestones, flights, and dates.</p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan text-white hover:scale-105 transition-all flex items-center gap-1.5 shadow-lg shadow-accent-indigo/25 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" /> Add Milestone
        </button>
      </header>

      {/* VERTICAL TIMELINE CONTAINER */}
      <div className="flex-1 px-6 md:px-8 py-10 overflow-y-auto max-w-4xl mx-auto w-full relative">
        {milestones.length > 0 ? (
          <div className="relative">
            {/* Middle connecting line */}
            <div className="absolute left-4 sm:left-1/2 top-2 bottom-2 w-0.5 bg-gradient-to-b from-accent-indigo via-accent-blue to-accent-cyan opacity-40 -translate-x-1/2" />

            {/* List */}
            <div className="space-y-12">
              {milestones.map((m, idx) => {
                const isLeft = idx % 2 === 0;
                return (
                  <div 
                    key={m.id} 
                    className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-0 ${
                      isLeft ? 'sm:flex-row' : 'sm:flex-row-reverse'
                    }`}
                  >
                    {/* Detail Card side */}
                    <div className="w-full sm:w-[45%] text-left">
                      <motion.div
                        initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: idx * 0.05 }}
                      >
                        <GlassCard hoverable={false} className="border-glass-border relative group hover:border-glass-border-hover transition-colors">
                          <span className="text-[10px] font-mono text-accent-cyan font-bold block mb-1">
                            {new Date(m.date).toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' })}
                          </span>
                          <h3 className="font-heading font-extrabold text-lg text-white mb-2 leading-tight">
                            {m.title}
                          </h3>
                          <p className="text-xs text-gray-400 leading-relaxed">
                            {m.description}
                          </p>
                          <button
                            onClick={(e) => handleDelete(m.id, e)}
                            className="absolute top-4 right-4 p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </GlassCard>
                      </motion.div>
                    </div>

                    {/* Circle Node center */}
                    <div className="absolute left-4 sm:relative sm:left-auto sm:translate-x-0 w-8 h-8 rounded-full border bg-background-primary flex items-center justify-center z-10 -translate-x-1/2 scale-110 shadow-lg"
                      style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${getCategoryStyles(m.category)}`}>
                        {getIcon(m.category)}
                      </div>
                    </div>

                    {/* Empty placeholder side */}
                    <div className="hidden sm:block w-[45%]" />
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="py-24 flex flex-col items-center justify-center text-gray-500 gap-2">
            <GitCommit className="w-12 h-12 opacity-35 text-accent-indigo" />
            <span className="text-sm font-semibold">Timeline is empty</span>
            <p className="text-xs text-gray-400">Add the day you first met, first texted, or flights you took together.</p>
          </div>
        )}
      </div>

      {/* ADD MILESTONE MODAL */}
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

              <h3 className="font-heading font-bold text-xl mb-4 text-white">Add Milestone</h3>
              
              <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
                
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Milestone Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Met at the Airport"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Short Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Taylor held a huge sign and we ran into each other's arms!"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs min-h-[80px]"
                  />
                </div>

                {/* Category & Date Row */}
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

                  {/* Date */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-400 px-1">Date</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>

                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 mt-2 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] active:scale-95 transition-all text-xs"
                >
                  Save Milestone
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

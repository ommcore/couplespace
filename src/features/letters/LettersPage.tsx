import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { LoveLetter } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Mail, Send, Calendar, Archive, Star, Clock, Lock, 
  Unlock, PenTool, Check, Inbox, ArrowLeft, Heart, Sparkles 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const LettersPage: React.FC = () => {
  const { user } = useAuth();
  const [letters, setLetters] = useState<LoveLetter[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<LoveLetter | null>(null);
  
  const [view, setView] = useState<'inbox' | 'outbox' | 'write'>('inbox');
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [typedContent, setTypedContent] = useState('');

  // Write new letter states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [theme, setTheme] = useState<'parchment' | 'velvet' | 'stars' | 'rose'>('parchment');
  const [scheduleSend, setScheduleSend] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');

  const themes = [
    { value: 'parchment', label: 'Classic Parchment', bg: 'bg-[#F2E8CF] text-[#3D341D]', border: 'border-[#D9C5B2]', font: 'font-serif' },
    { value: 'velvet', label: 'Dark Velvet', bg: 'bg-gradient-to-br from-[#400E19] to-[#20050B] text-[#F3E5AB]', border: 'border-[#F3E5AB]/40', font: 'font-mono' },
    { value: 'stars', label: 'Starry Night', bg: 'bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#311042] text-cyan-100', border: 'border-cyan-500/30', font: 'font-sans' },
    { value: 'rose', label: 'Petal Rose', bg: 'bg-[#FDF2F8] text-[#9D174D]', border: 'border-[#F472B6]', font: 'font-sans' }
  ];

  const loadLetters = () => {
    setLetters(dbService.getLetters());
  };

  useEffect(() => {
    loadLetters();

    // Subscribe to database changes
    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'LETTERS_UPDATED') {
        loadLetters();
      }
    });

    return () => unsubscribe();
  }, []);

  // Simulate typewriter animation when envelope is fully open
  useEffect(() => {
    if (envelopeOpen && selectedLetter) {
      setTypedContent('');
      let index = 0;
      const interval = setInterval(() => {
        setTypedContent(prev => prev + selectedLetter.content.charAt(index));
        index++;
        if (index >= selectedLetter.content.length) {
          clearInterval(interval);
        }
      }, 20); // typing speed
      return () => clearInterval(interval);
    }
  }, [envelopeOpen, selectedLetter]);

  // Handle Envelope Open Step
  const handleOpenEnvelope = () => {
    if (!selectedLetter) return;
    setIsOpening(true);
    // Envelope open triggers: flap fold -> slide paper out -> show text
    setTimeout(() => {
      setEnvelopeOpen(true);
      setIsOpening(false);
      dbService.markLetterAsRead(selectedLetter.id);
    }, 1500); // duration of opening animation
  };

  const handleBackToList = () => {
    setSelectedLetter(null);
    setEnvelopeOpen(false);
    setTypedContent('');
  };

  // Send / Draft actions
  const handleSendLetter = (status: 'sent' | 'draft') => {
    if (!title.trim() || !content.trim()) {
      toast.error('Please complete the title and content');
      return;
    }

    let sendAtTime: number | undefined = undefined;
    if (status === 'sent' && scheduleSend && scheduleDate) {
      sendAtTime = new Date(scheduleDate).getTime();
    }

    dbService.saveLetter({
      title,
      content,
      theme,
      status: sendAtTime ? 'scheduled' : status,
      sendAt: sendAtTime,
    });

    toast.success(status === 'sent' ? 'Letter dispatched! 💌' : 'Letter draft saved.');
    // Reset writing desk
    setTitle('');
    setContent('');
    setTheme('parchment');
    setScheduleSend(false);
    setScheduleDate('');
    setView('outbox');
    loadLetters();
  };

  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.toggleLetterFavorite(id);
    loadLetters();
    toast.success('Favorites updated');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.deleteLetter(id);
    setSelectedLetter(null);
    loadLetters();
    toast.success('Letter removed');
  };

  // Filtering letters
  const receivedLetters = letters.filter(l => l.to === user?.uid && l.status === 'sent');
  const sentLetters = letters.filter(l => l.from === user?.uid);
  const currentTheme = themes.find(t => t.value === selectedLetter?.theme) || themes[0];

  return (
    <div className="flex-1 flex flex-col lg:pl-72 h-screen text-white select-none relative overflow-hidden">
      
      {/* WRITING OR READING OVERLAY */}
      <AnimatePresence>
        {selectedLetter && (
          <motion.div 
            className="absolute inset-0 bg-[#0B0F19] z-50 overflow-y-auto flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="w-full max-w-2xl flex flex-col items-center">
              
              {/* Back Nav */}
              <button 
                onClick={handleBackToList}
                className="self-start mb-6 px-4 py-2 bg-white/5 border border-glass-border hover:bg-white/10 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back to desk
              </button>

              {/* ENVELOPE OPENING STEP */}
              {!envelopeOpen ? (
                <div className="flex flex-col items-center justify-center h-[400px]">
                  {/* Envelope wrapper */}
                  <motion.div 
                    onClick={handleOpenEnvelope}
                    className={`relative w-80 h-52 bg-[#C2410C]/85 rounded-xl border border-orange-500 shadow-2xl flex items-center justify-center cursor-pointer hover:scale-105 transition-transform ${isOpening ? 'pointer-events-none' : ''}`}
                    animate={isOpening ? {
                      y: [-10, 10, -10],
                      rotate: [-2, 2, -2],
                      scale: [1, 1.05, 1]
                    } : {}}
                    transition={isOpening ? { duration: 1.5, repeat: Infinity } : {}}
                  >
                    {/* Flap */}
                    <div className="absolute top-0 left-0 right-0 h-24 bg-[#EA580C] origin-top border-b border-orange-600/40 rounded-t-xl" />
                    
                    {/* Stamp */}
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center relative z-10 border-2 border-red-500 animate-pulse">
                      <Heart className="w-6 h-6 text-red-500 fill-red-500" />
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end text-[10px] font-bold tracking-wider text-orange-200">
                      <span>FOR: {user?.displayName.toUpperCase()}</span>
                      <span>FROM: HEART</span>
                    </div>
                  </motion.div>
                  <p className="text-gray-400 text-xs font-semibold mt-6 tracking-wide">
                    {isOpening ? 'Opening the envelope...' : 'Click the envelope seal to open'}
                  </p>
                </div>
              ) : (
                /* LETTER DESK VIEW */
                <motion.div 
                  className={`w-full p-8 md:p-12 rounded-[28px] border shadow-2xl relative select-text leading-relaxed text-left min-h-[450px] ${currentTheme.bg} ${currentTheme.border} ${currentTheme.font}`}
                  initial={{ y: 100, scale: 0.9, opacity: 0 }}
                  animate={{ y: 0, scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 120 }}
                >
                  {/* Theme accents */}
                  {selectedLetter.theme === 'stars' && (
                    <div className="absolute top-4 right-4 text-yellow-300 flex gap-1">
                      <Sparkles className="w-4 h-4 animate-pulse" />
                    </div>
                  )}

                  <div className="flex justify-between items-start border-b border-current/10 pb-4 mb-6">
                    <div>
                      <h3 className="text-2xl font-bold font-heading">{selectedLetter.title}</h3>
                      <p className="text-xs opacity-60 mt-1">
                        Received: {new Date(selectedLetter.createdAt).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    <button 
                      onClick={(e) => handleToggleFavorite(selectedLetter.id, e)}
                      className="p-1 rounded hover:bg-black/5"
                    >
                      <Star className={`w-5 h-5 ${selectedLetter.favorite ? 'text-amber-500 fill-amber-500' : 'opacity-40'}`} />
                    </button>
                  </div>

                  <p className="whitespace-pre-line text-sm md:text-base leading-loose min-h-[220px]">
                    {typedContent}
                    <span className="w-1.5 h-4 bg-current inline-block animate-pulse ml-0.5" />
                  </p>
                  
                  <div className="flex justify-between items-center mt-12 border-t border-current/10 pt-4 text-xs font-semibold opacity-75">
                    <span>With love, from partner.</span>
                    <button 
                      onClick={(e) => handleDelete(selectedLetter.id, e)}
                      className="text-rose-500 hover:text-rose-600 flex items-center gap-0.5"
                    >
                      Delete letter
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REGULAR SHELL */}
      <div className="flex-1 flex flex-col h-full overflow-hidden p-6 md:p-8">
        
        {/* HEADER */}
        <header className="flex items-center justify-between border-b border-glass-border/30 pb-6 mb-6 text-left">
          <div>
            <h2 className="font-heading font-black text-3xl text-gradient-primary">Love Letters</h2>
            <p className="text-gray-400 text-sm mt-1">Write, archive, and schedule letters for your partner.</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setView('inbox')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${view === 'inbox' ? 'bg-accent-indigo text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
            >
              <Inbox className="w-4 h-4" /> Received
            </button>
            <button
              onClick={() => setView('outbox')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${view === 'outbox' ? 'bg-accent-indigo text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
            >
              <Send className="w-4 h-4" /> Outbox / Drafts
            </button>
            <button
              onClick={() => setView('write')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent-indigo to-accent-blue text-white hover:scale-105 transition-all flex items-center gap-1.5`}
            >
              <PenTool className="w-4 h-4" /> Write Letter
            </button>
          </div>
        </header>

        {/* INNER SCROLL BODY */}
        <div className="flex-1 overflow-y-auto">
          
          {/* VIEW: RECEIVED LETTERS */}
          {view === 'inbox' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
              {receivedLetters.length > 0 ? (
                receivedLetters.map(l => (
                  <GlassCard 
                    key={l.id}
                    onClick={() => setSelectedLetter(l)}
                    className="flex flex-col justify-between h-48 hover:border-accent-indigo/40"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <Mail className={`w-5 h-5 ${l.isRead ? 'text-gray-500' : 'text-accent-indigo animate-bounce'}`} />
                        <button onClick={(e) => handleToggleFavorite(l.id, e)}>
                          <Star className={`w-4.5 h-4.5 ${l.favorite ? 'text-amber-500 fill-amber-500' : 'text-gray-500'}`} />
                        </button>
                      </div>
                      <h4 className="font-heading font-bold text-base text-white line-clamp-1">{l.title}</h4>
                      <p className="text-xs text-gray-400 line-clamp-3 mt-1.5 leading-normal">
                        {l.content}
                      </p>
                    </div>

                    <div className="border-t border-glass-border pt-2.5 mt-4 flex justify-between items-center text-[10px] text-gray-500 font-mono">
                      <span>{new Date(l.createdAt).toLocaleDateString()}</span>
                      <span className="uppercase text-accent-cyan font-bold">{l.isRead ? 'Opened' : 'Unopened 💌'}</span>
                    </div>
                  </GlassCard>
                ))
              ) : (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-500 gap-2">
                  <Mail className="w-10 h-10 opacity-30 text-accent-indigo" />
                  <span className="text-sm font-semibold">No letters received yet</span>
                  <p className="text-xs text-gray-400">Letters sent by your partner will appear here.</p>
                </div>
              )}
            </div>
          )}

          {/* VIEW: OUTBOX & DRAFTS */}
          {view === 'outbox' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
              {sentLetters.length > 0 ? (
                sentLetters.map(l => (
                  <GlassCard 
                    key={l.id}
                    className="flex flex-col justify-between h-48 border-glass-border"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        {l.status === 'draft' && <span className="px-2 py-0.5 rounded bg-white/5 border border-glass-border text-[9px] font-bold text-gray-400 uppercase">Draft</span>}
                        {l.status === 'sent' && <Send className="w-4 h-4 text-accent-cyan" />}
                        {l.status === 'scheduled' && <Clock className="w-4 h-4 text-accent-indigo" />}
                        
                        <div className="flex items-center gap-1.5">
                          <button onClick={(e) => handleToggleFavorite(l.id, e)}>
                            <Star className={`w-4 h-4 ${l.favorite ? 'text-amber-500 fill-amber-500' : 'text-gray-500'}`} />
                          </button>
                          <button onClick={(e) => handleDelete(l.id, e)} className="text-gray-500 hover:text-rose-400">
                            <Archive className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <h4 className="font-heading font-bold text-base text-white line-clamp-1">{l.title}</h4>
                      <p className="text-xs text-gray-400 line-clamp-3 mt-1.5 leading-normal">
                        {l.content}
                      </p>
                    </div>

                    <div className="border-t border-glass-border pt-2.5 mt-4 flex justify-between items-center text-[10px] text-gray-500 font-mono">
                      <span>{new Date(l.createdAt).toLocaleDateString()}</span>
                      <span className="uppercase text-accent-cyan font-bold">
                        {l.status === 'sent' && 'Sent'}
                        {l.status === 'draft' && 'Draft'}
                        {l.status === 'scheduled' && 'Scheduled'}
                      </span>
                    </div>
                  </GlassCard>
                ))
              ) : (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-500 gap-2">
                  <Send className="w-10 h-10 opacity-30 text-accent-indigo" />
                  <span className="text-sm font-semibold">No letters sent yet</span>
                  <button onClick={() => setView('write')} className="mt-2 text-xs text-accent-indigo hover:underline">Write one now</button>
                </div>
              )}
            </div>
          )}

          {/* VIEW: WRITE LETTER */}
          {view === 'write' && (
            <GlassCard hoverable={false} className="max-w-2xl mx-auto text-left flex flex-col gap-5 bg-background-secondary/30">
              <h3 className="font-heading font-bold text-lg text-white">Write a Love Letter</h3>
              
              {/* Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-400 px-1">Letter Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. A little reminder..."
                  className="w-full px-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm"
                />
              </div>

              {/* Theme selection */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-400 px-1">Envelope Theme</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {themes.map(t => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setTheme(t.value as any)}
                      className={`p-3 rounded-xl border text-xs font-semibold transition-all ${theme === t.value ? 'border-accent-indigo bg-accent-indigo/10 text-white' : 'border-glass-border bg-white/5 text-gray-400 hover:text-white'}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content text */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-400 px-1">Write Letter</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Dear partner, write your thoughts..."
                  className="w-full px-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm min-h-[160px] leading-relaxed"
                />
              </div>

              {/* Schedule send toggle */}
              <div className="p-4 rounded-xl bg-white/5 border border-glass-border flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-gray-300">
                    <Calendar className="w-4 h-4 text-accent-indigo" />
                    <span className="font-semibold">Schedule Delivery (Send Later)</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={scheduleSend}
                    onChange={(e) => setScheduleSend(e.target.checked)}
                    className="rounded border-glass-border bg-white/5 text-accent-indigo focus:ring-0 w-4 h-4"
                  />
                </div>
                {scheduleSend && (
                  <div className="flex flex-col gap-1 text-left mt-1">
                    <span className="text-[10px] text-gray-400 font-semibold px-1">Unlock Target Date</span>
                    <input
                      type="datetime-local"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="bg-background-secondary border border-glass-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none w-full max-w-xs"
                    />
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 justify-end mt-2">
                <button
                  onClick={() => handleSendLetter('draft')}
                  className="px-5 py-3 border border-glass-border hover:bg-white/5 text-gray-300 font-semibold rounded-xl text-xs transition-all"
                >
                  Save as Draft
                </button>
                <button
                  onClick={() => handleSendLetter('sent')}
                  className="px-6 py-3 bg-gradient-to-r from-accent-indigo to-accent-blue hover:scale-105 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-accent-indigo/15"
                >
                  <Send className="w-3.5 h-3.5" /> {scheduleSend ? 'Schedule Letter' : 'Send Letter'}
                </button>
              </div>
            </GlassCard>
          )}

        </div>
      </div>
    </div>
  );
};

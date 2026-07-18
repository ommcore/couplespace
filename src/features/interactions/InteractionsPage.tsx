import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { DailyQuestion, AppNotification } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { Heart, Smile, Sparkles, Send, Calendar, AlertCircle, Quote, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';

export const InteractionsPage: React.FC = () => {
  const { user, partner } = useAuth();
  
  const [dailyQuestions, setDailyQuestions] = useState<DailyQuestion[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<DailyQuestion | null>(null);
  const [answerInput, setAnswerInput] = useState('');
  
  const [heartPulsing, setHeartPulsing] = useState(false);
  const [hugAnimating, setHugAnimating] = useState(false);

  // Load questions
  const loadQuestions = () => {
    const list = dbService.getDailyQuestions();
    setDailyQuestions(list);
    
    // Get today's question or seed it
    const todayStr = new Date().toISOString().substring(0, 10);
    let todayQ = list.find(q => q.id === todayStr);
    
    if (!todayQ) {
      // Create new question for today
      todayQ = dbService.answerDailyQuestion(todayStr, '');
      // Clear answer text in DB first to ensure it's not pre-answered
      todayQ.answers = {};
      todayQ.answeredAt = {};
      dbService.broadcast('DAILY_QUESTION_UPDATED', dbService.getDailyQuestions(), true);
    }
    setActiveQuestion(todayQ);
  };

  useEffect(() => {
    loadQuestions();

    // Subscribe to DB changes & Interactions
    const unsubscribe = dbService.subscribe((type, data) => {
      if (type === 'DAILY_QUESTION_UPDATED') {
        loadQuestions();
      } else if (type === 'INTERACTION') {
        // If partner sent an interaction, trigger animations locally!
        if (data.type === 'thinking') {
          handleIncomingThinking();
        } else if (data.type === 'hug') {
          handleIncomingHug();
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Received interactions triggers
  const handleIncomingThinking = () => {
    setHeartPulsing(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#EC4899', '#F43F5E', '#D946EF']
    });
    toast('Partner is thinking of you! ❤️', { icon: '💖', duration: 4000 });
    setTimeout(() => setHeartPulsing(false), 2000);
  };

  const handleIncomingHug = () => {
    setHugAnimating(true);
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 300]);
    }
    toast('Received a warm virtual hug! 🤗', { icon: '🧸', duration: 4000 });
    setTimeout(() => setHugAnimating(false), 2500);
  };

  // Click triggers
  const handleSendThinking = () => {
    setHeartPulsing(true);
    dbService.sendThinkingOfYou();
    confetti({
      particleCount: 60,
      spread: 50,
      origin: { y: 0.8 },
      colors: ['#EC4899', '#F43F5E']
    });
    toast.success('Sent! Pulsed partner\'s screen.');
    setTimeout(() => setHeartPulsing(false), 2000);
  };

  const handleSendHug = () => {
    setHugAnimating(true);
    dbService.sendVirtualHug();
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]);
    }
    toast.success('Hug dispatched! 🤗');
    setTimeout(() => setHugAnimating(false), 2500);
  };

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim()) {
      toast.error('Please enter an answer');
      return;
    }

    const todayStr = new Date().toISOString().substring(0, 10);
    dbService.answerDailyQuestion(todayStr, answerInput.trim());
    toast.success('Answer submitted!');
    setAnswerInput('');
    loadQuestions();
  };

  // Answering flags
  const myUid = user?.uid || 'user-a';
  const partnerUid = partner?.uid || 'user-b';

  const hasIAnswered = activeQuestion?.answers[myUid] ? true : false;
  const hasPartnerAnswered = activeQuestion?.answers[partnerUid] ? true : false;

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 border-b border-glass-border/30 text-left">
        <h2 className="font-heading font-black text-3xl text-gradient-primary">Real-time Connection</h2>
        <p className="text-gray-400 text-sm mt-1">Instant micro-interactions and daily check-ins to stay close.</p>
      </header>

      {/* CORE WRAPPER */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 md:p-8 overflow-y-auto">
        
        {/* LEFT COLUMN: INTERACTION BUTTONS */}
        <div className="flex flex-col gap-6">
          
          {/* THINKING OF YOU HEART */}
          <GlassCard hoverable={false} className="border-glass-border flex flex-col items-center justify-center p-8 text-center h-[320px] relative overflow-hidden bg-gradient-to-br from-rose-500/10 via-transparent to-transparent">
            <span className="text-[10px] font-bold text-accent-rose tracking-widest uppercase mb-4 block">
              THINKING OF YOU
            </span>

            <motion.button
              onClick={handleSendThinking}
              className="w-36 h-36 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center shadow-xl shadow-rose-500/20 hover:scale-105 active:scale-95 transition-transform relative z-10 cursor-pointer"
              animate={heartPulsing ? {
                scale: [1, 1.2, 1, 1.3, 1],
              } : {
                scale: [1, 1.05, 1]
              }}
              transition={heartPulsing ? {
                duration: 0.8,
                ease: 'easeInOut'
              } : {
                duration: 2.5,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            >
              <Heart className="w-16 h-16 text-white fill-white animate-pulse" />
            </motion.button>

            {/* Glowing ring */}
            <motion.div 
              className="absolute w-40 h-40 rounded-full border border-rose-500/35 -z-10"
              animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />

            <p className="text-gray-400 text-xs font-semibold mt-6 tracking-wide">
              Press the heart to send instant spark confetti to your partner's screen
            </p>
          </GlassCard>

          {/* VIRTUAL HUG BUTTON */}
          <GlassCard hoverable={false} className="border-glass-border flex flex-col items-center justify-center p-8 text-center h-[240px] relative bg-gradient-to-tr from-accent-indigo/15 to-transparent">
            <span className="text-[10px] font-bold text-accent-indigo tracking-widest uppercase mb-4 block">
              VIRTUAL HUG
            </span>

            <motion.button
              onClick={handleSendHug}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-accent-indigo to-accent-blue text-white font-bold hover:scale-[1.02] active:scale-95 transition-transform flex items-center gap-2 shadow-lg shadow-accent-indigo/25 relative z-10 cursor-pointer"
              animate={hugAnimating ? {
                x: [-4, 4, -4, 4, 0],
                y: [-2, 2, -2, 2, 0]
              } : {}}
              transition={{ duration: 0.5 }}
            >
              <Smile className="w-5 h-5" /> Send Virtual Hug
            </motion.button>

            {/* Float hearts particles */}
            <AnimatePresence>
              {hugAnimating && (
                <div className="absolute inset-0 pointer-events-none">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute text-pink-500 text-lg"
                      style={{
                        left: `${40 + Math.random() * 20}%`,
                        top: '50%'
                      }}
                      initial={{ y: 0, opacity: 1, scale: 0.5 }}
                      animate={{ y: -120, opacity: 0, scale: 1.5 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.5, delay: i * 0.1 }}
                    >
                      ❤️
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>

            <p className="text-gray-400 text-xs font-semibold mt-6 tracking-wide">
              Triggers a soft heartbeat vibration sequence on your partner's phone
            </p>
          </GlassCard>

        </div>

        {/* RIGHT COLUMN: DAILY QUESTION MODULE */}
        <div className="flex flex-col gap-6 text-left">
          
          <GlassCard hoverable={false} className="border-glass-border flex-1 flex flex-col justify-between min-h-[380px]">
            <div>
              <span className="text-[10px] font-bold text-accent-cyan tracking-widest uppercase mb-1 block">
                DAILY PROMPT
              </span>
              <div className="flex gap-3 items-start mt-4">
                <Quote className="w-8 h-8 text-accent-cyan opacity-40 flex-shrink-0" />
                <h3 className="font-heading font-black text-xl md:text-2xl text-white leading-tight">
                  {activeQuestion?.question || 'What is one memory you never want to forget?'}
                </h3>
              </div>
            </div>

            {/* Answer Display logic */}
            <div className="my-6 space-y-4">
              {hasIAnswered ? (
                <>
                  {/* My Answer */}
                  <div className="p-4.5 rounded-2xl bg-white/5 border border-glass-border">
                    <span className="text-[10px] font-bold text-accent-indigo tracking-wider uppercase">My Response</span>
                    <p className="text-sm text-gray-200 mt-1 leading-relaxed">
                      "{activeQuestion?.answers[myUid]}"
                    </p>
                  </div>

                  {/* Partner Answer */}
                  {hasPartnerAnswered ? (
                    <div className="p-4.5 rounded-2xl bg-accent-cyan/5 border border-accent-cyan/20">
                      <span className="text-[10px] font-bold text-accent-cyan tracking-wider uppercase">
                        {partner?.displayName || 'Taylor'}'s Response
                      </span>
                      <p className="text-sm text-gray-200 mt-1 leading-relaxed">
                        "{activeQuestion?.answers[partnerUid]}"
                      </p>
                    </div>
                  ) : (
                    <div className="p-4.5 rounded-2xl border border-dashed border-glass-border text-center flex flex-col items-center justify-center py-6 text-gray-500 gap-1.5 bg-black/10">
                      <MessageCircle className="w-5 h-5 opacity-40 animate-pulse text-accent-cyan" />
                      <span className="text-xs">Waiting for {partner?.displayName || 'Taylor'} to answer...</span>
                      <span className="text-[9px] text-gray-600">Answers remain hidden until both partners complete the prompt.</span>
                    </div>
                  )}
                </>
              ) : (
                /* INPUT FORM FOR ANSWERS */
                <form onSubmit={handleAnswerSubmit} className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1 text-left">
                    <span className="text-[10px] text-gray-400 font-semibold px-1">Your Answer</span>
                    <textarea
                      value={answerInput}
                      onChange={(e) => setAnswerInput(e.target.value)}
                      placeholder="Write your thoughts honestly..."
                      className="w-full px-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs min-h-[100px] leading-relaxed"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-3 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] active:scale-95 transition-all text-xs flex items-center justify-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> Submit Response
                  </button>
                </form>
              )}
            </div>

            <div className="border-t border-glass-border/30 pt-3 flex items-center justify-between text-[10px] text-gray-500 font-semibold font-mono">
              <span>PROMPT DATE: {activeQuestion?.id}</span>
              <span className="flex items-center gap-1 text-accent-cyan">
                <Sparkles className="w-3.5 h-3.5" /> Daily Prompt
              </span>
            </div>
          </GlassCard>

          {/* Past Answers History log */}
          <GlassCard hoverable={false} className="border-glass-border h-[180px]">
            <h3 className="font-heading font-extrabold text-xs text-gray-400 tracking-wider uppercase mb-3">Past Prompts History</h3>
            <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[110px] pr-1">
              {dailyQuestions.filter(q => q.id !== new Date().toISOString().substring(0, 10)).map(q => (
                <div key={q.id} className="p-3 rounded-xl border border-glass-border bg-white/5 text-xs">
                  <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 mb-1">
                    <span>{q.id}</span>
                    <span className="text-accent-cyan">Completed</span>
                  </div>
                  <p className="font-semibold text-white truncate">"{q.question}"</p>
                </div>
              ))}
            </div>
          </GlassCard>

        </div>

      </div>

    </div>
  );
};

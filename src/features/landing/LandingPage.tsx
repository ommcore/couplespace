import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Sparkles, Shield, Rocket, ArrowRight, Zap, ArrowUpRight, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const handleStart = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/auth');
    }
  };

  const handleDemo = async () => {
    try {
      // Direct quick-demo login
      toast.loading('Initializing demo space...', { id: 'demo-login' });
      await login('alex@couplespace.app', 'password');
      toast.success('Welcome to Couple Space! Alex logged in.', { id: 'demo-login' });
      navigate('/dashboard');
    } catch (e) {
      toast.error('Failed to start demo.');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring' as const, damping: 25, stiffness: 200 }
    }
  };


  return (
    <div className="min-h-screen text-white flex flex-col relative overflow-x-hidden">
      {/* GLASS NAVIGATION BAR */}
      <header className="sticky top-0 w-full z-50 border-b border-glass-border bg-background-primary/45 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 select-none cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-accent-indigo via-accent-blue to-accent-cyan flex items-center justify-center">
            <Heart className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-heading font-extrabold text-base tracking-widest bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            COUPLE SPACE
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm text-gray-400 font-medium">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#tech" className="hover:text-white transition-colors">Architecture</a>
          <a href="#about" className="hover:text-white transition-colors">Security</a>
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={handleDemo}
            className="hidden sm:inline-flex items-center text-xs font-semibold text-accent-cyan hover:text-white transition-colors gap-1"
          >
            Quick Demo <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={handleStart}
            className="px-5 py-2 rounded-xl bg-white/5 border border-glass-border hover:bg-white/10 text-sm font-semibold transition-all hover:scale-105"
          >
            {user ? 'Go to Dashboard' : 'Sign In'}
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-16 md:py-24 flex flex-col items-center text-center justify-center z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center"
        >
          {/* Announcement Tag */}
          <motion.div 
            variants={itemVariants}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-indigo/15 border border-accent-indigo/30 text-accent-indigo text-xs font-bold mb-8 uppercase tracking-widest"
          >
            <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3s' }} />
            Premium Space for Long Distance
          </motion.div>

          {/* Headline */}
          <motion.h1 
            variants={itemVariants}
            className="font-heading font-black text-4xl sm:text-6xl md:text-7xl tracking-tight leading-[1.05] max-w-4xl"
          >
            Distance means nothing when someone{' '}
            <span className="bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan bg-clip-text text-transparent">
              means everything.
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p 
            variants={itemVariants}
            className="text-gray-400 text-base sm:text-xl max-w-2xl mt-6 leading-relaxed font-sans"
          >
            A private, beautiful space built specifically for couples to curate memories, stay synchronized in real-time, write letters, track moods, and share life's little moments together.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 mt-10 w-full sm:w-auto"
          >
            <button
              onClick={handleStart}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan text-white text-base font-bold shadow-xl shadow-accent-indigo/25 hover:shadow-accent-indigo/35 hover:scale-105 transition-all flex items-center justify-center gap-2 group"
            >
              Create Your Space
              <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={handleDemo}
              className="px-8 py-4 rounded-2xl bg-white/5 border border-glass-border hover:bg-white/10 text-white text-base font-semibold transition-all hover:scale-105 flex items-center justify-center gap-2"
            >
              Watch Demo
            </button>
          </motion.div>
        </motion.div>

        {/* FEATURES BRIEF GRID */}
        <section id="features" className="w-full mt-32 border-t border-glass-border/50 pt-20">
          <h2 className="font-heading font-bold text-2xl sm:text-4xl mb-4 text-center">
            Everything you need, in one private space
          </h2>
          <p className="text-gray-400 mb-12 max-w-md mx-auto text-sm sm:text-base">
            Ditch the bloated social networks. Enjoy a cozy haven designed with high fidelity details.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {/* Feature 1 */}
            <div className="glass-panel p-6 rounded-[24px] border border-glass-border">
              <div className="w-12 h-12 rounded-xl bg-accent-indigo/10 flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-accent-indigo" />
              </div>
              <h3 className="font-heading font-bold text-lg mb-2">Interactions Sync</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Send virtual hugs with physical vibration feedback. Burst full-screen heart confetti on your partner's screen instantly.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel p-6 rounded-[24px] border border-glass-border">
              <div className="w-12 h-12 rounded-xl bg-accent-blue/10 flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-accent-blue" />
              </div>
              <h3 className="font-heading font-bold text-lg mb-2">Real-time Notes & Letters</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Collaborate on plans with typing indicators. Draft beautiful, theme-based love letters that can be scheduled to unlock later.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel p-6 rounded-[24px] border border-glass-border">
              <div className="w-12 h-12 rounded-xl bg-accent-cyan/10 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-accent-cyan" />
              </div>
              <h3 className="font-heading font-bold text-lg mb-2">Daily Quizzes & Games</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Answer daily relationship prompts, play synced Rock-Paper-Scissors, and take compatibility quizzes together to feel close.
              </p>
            </div>
          </div>
        </section>

        {/* TECH DETAILS */}
        <section id="tech" className="w-full mt-24 border-t border-glass-border/50 pt-20 flex flex-col md:flex-row items-center gap-12 text-left">
          <div className="flex-1">
            <span className="text-xs font-bold text-accent-cyan tracking-widest uppercase mb-2 block">
              Production Architecture
            </span>
            <h2 className="font-heading font-black text-3xl sm:text-4xl mb-4 leading-tight">
              A hybrid real-time synchronization engine.
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Built with React 19, TypeScript, and Tailwind CSS. The app features a zero-configuration, local-first simulated sync mode that broadcasts changes across browser windows using the browser's native BroadcastChannel. When credentials are supplied, it upgrades to a secure Firebase cloud sync instantly.
            </p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-200">
                <Zap className="w-4 h-4 text-emerald-400" />
                <span>Sub-millisecond local latency updates.</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-200">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Zero analytics, zero ads, fully private storage.</span>
              </div>
            </div>
          </div>
          <div className="flex-1 w-full bg-white/5 border border-glass-border rounded-[24px] p-6 relative overflow-hidden backdrop-blur-md">
            <div className="flex items-center justify-between mb-4 border-b border-glass-border pb-3">
              <span className="text-xs font-mono text-gray-400">couple-space-config.yml</span>
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </div>
            </div>
            <pre className="text-xs text-cyan-400/90 font-mono overflow-x-auto leading-relaxed">
{`# Couple Space Tech Stack
frontend:
  framework: React 19 (Vite)
  styling: Tailwind CSS v4
  animations: Framer Motion
  forms: React Hook Form + Zod
backend_fallback:
  auth: Firebase Authentication
  database: Firestore Database
  storage: Firebase Storage
local_sync:
  broadcast: BroadcastChannel v1
  state_persist: LocalStorage`}
            </pre>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-glass-border bg-background-secondary/20 py-8 px-6 text-center text-xs text-gray-500 z-10 mt-20">
        <p>© 2026 Couple Space. Built with ❤️ for long distance connection.</p>
        <p className="mt-1 text-gray-600">Premium design styled with Outfit and Inter.</p>
      </footer>
    </div>
  );
};

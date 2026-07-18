import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Heart, User, MapPin, Globe, Copy, Check, ArrowRight, ArrowLeft, HeartHandshake } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const { user, partner, updateProfile, connectSpace } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [timezone, setTimezone] = useState(user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [photoURL, setPhotoURL] = useState(user?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80');

  const [partnerCode, setPartnerCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const avatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80',
  ];

  const handleProfileSave = async () => {
    if (!displayName.trim()) {
      toast.error('Please enter a display name');
      return;
    }

    try {
      await updateProfile({
        displayName,
        bio,
        location,
        timezone,
        photoURL
      });
      toast.success('Profile customized successfully!');
      setStep(2);
    } catch (e) {
      toast.error('Failed to update profile.');
    }
  };

  const handleCopyCode = () => {
    if (user?.inviteCode) {
      navigator.clipboard.writeText(user.inviteCode);
      setCopied(true);
      toast.success('Invite code copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleConnect = async () => {
    if (!partnerCode.trim()) {
      toast.error('Please enter a code');
      return;
    }

    setConnecting(true);
    try {
      const success = await connectSpace(partnerCode.toUpperCase().trim());
      if (success) {
        setStep(3);
      } else {
        toast.error('Invalid connection code. Try using "TAYL456" or "ALEX123" for demo accounts, or enter any code longer than 3 characters.');
      }
    } catch (e) {
      toast.error('Connection failed.');
    } finally {
      setConnecting(false);
    }
  };

  const pageVariants = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 }
  };

  return (
    <div className="min-h-screen text-white flex items-center justify-center p-6 relative">
      <div className="w-full max-w-xl bg-background-secondary/40 border border-glass-border rounded-[32px] p-8 md:p-10 backdrop-blur-xl relative z-10 shadow-2xl overflow-hidden">
        
        {/* Step dots */}
        <div className="flex justify-center gap-2 mb-8">
          <span className={`w-2.5 h-2.5 rounded-full transition-colors ${step === 1 ? 'bg-accent-indigo' : 'bg-white/10'}`} />
          <span className={`w-2.5 h-2.5 rounded-full transition-colors ${step === 2 ? 'bg-accent-indigo' : 'bg-white/10'}`} />
          <span className={`w-2.5 h-2.5 rounded-full transition-colors ${step === 3 ? 'bg-accent-indigo' : 'bg-white/10'}`} />
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1: Customize Profile */}
          {step === 1 && (
            <motion.div
              key="step1"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="flex flex-col text-left"
            >
              <h2 className="font-heading font-black text-2xl md:text-3xl mb-1 text-center">Customize Your Profile</h2>
              <p className="text-gray-400 text-sm mb-8 text-center">Tell your partner a bit about yourself.</p>

              {/* Avatar Selector */}
              <div className="flex flex-col items-center gap-3 mb-6">
                <img
                  src={photoURL}
                  alt="Current Avatar"
                  className="w-20 h-20 rounded-full object-cover ring-4 ring-accent-indigo/35"
                />
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Choose Avatar</span>
                <div className="flex gap-2">
                  {avatars.map((av, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPhotoURL(av)}
                      className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-all hover:scale-110 ${photoURL === av ? 'border-accent-indigo scale-105' : 'border-transparent'}`}
                    >
                      <img src={av} alt="avatar option" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Display Name */}
              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-xs font-semibold text-gray-300 px-1">Display Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm"
                  />
                </div>
              </div>

              {/* Bio */}
              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-xs font-semibold text-gray-300 px-1">Bio / Status</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="e.g. Living in New York, loving music."
                  className="w-full px-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm min-h-[80px]"
                />
              </div>

              {/* Location & Timezone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-300 px-1">Current Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. London, UK"
                      className="w-full pl-11 pr-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-300 px-1">Timezone</label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="e.g. Europe/London"
                      className="w-full pl-11 pr-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm font-mono text-[11px]"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={handleProfileSave}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-accent-indigo to-accent-blue text-white font-bold hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                Continue Setup
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* STEP 2: Match / Invite Code */}
          {step === 2 && (
            <motion.div
              key="step2"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="flex flex-col text-left"
            >
              <h2 className="font-heading font-black text-2xl md:text-3xl mb-1 text-center">Connect Your Space</h2>
              <p className="text-gray-400 text-sm mb-8 text-center">
                Couple Space requires exactly two connected partners. Share your code or enter theirs.
              </p>

              {/* Generate Invite Code */}
              <div className="p-5 rounded-2xl bg-white/5 border border-glass-border mb-6 flex flex-col gap-3">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your Connection Code</span>
                <div className="flex items-center justify-between bg-black/35 rounded-xl border border-glass-border p-3">
                  <span className="font-mono text-xl font-bold text-accent-cyan tracking-wider px-2">
                    {user?.inviteCode || 'GENERATING'}
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="p-2.5 rounded-lg bg-white/5 border border-glass-border hover:bg-white/10 transition-colors flex items-center gap-1.5 text-xs font-medium text-gray-300"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="text-[11px] text-gray-400 leading-normal">
                  Give this code to your partner. Once they enter it on their onboarding screen, your spaces will connect instantly.
                </p>
              </div>

              <div className="flex items-center gap-4 my-3 text-gray-500">
                <div className="flex-1 h-[1px] bg-glass-border" />
                <span className="text-xs font-bold uppercase tracking-widest">Or enter partner code</span>
                <div className="flex-1 h-[1px] bg-glass-border" />
              </div>

              {/* Enter Partner Code */}
              <div className="flex flex-col gap-1.5 mb-6">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={partnerCode}
                    onChange={(e) => setPartnerCode(e.target.value.toUpperCase())}
                    placeholder="Enter partner's code (e.g. TAYL456)"
                    className="flex-1 px-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm font-mono font-semibold uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal"
                  />
                  <button
                    onClick={handleConnect}
                    disabled={connecting}
                    className="px-6 py-3 rounded-xl bg-accent-indigo text-white font-bold hover:bg-accent-blue transition-colors disabled:opacity-50 text-sm"
                  >
                    {connecting ? 'Connecting...' : 'Connect'}
                  </button>
                </div>
                <p className="text-[10px] text-gray-500 mt-1">
                  Tip: For testing side-by-side tabs, copy the partner code from the dashboard or toggle.
                </p>
              </div>

              {/* Back Button */}
              <button
                onClick={() => setStep(1)}
                className="w-full py-3.5 border border-glass-border hover:bg-white/5 text-gray-400 hover:text-white rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Profile
              </button>
            </motion.div>
          )}

          {/* STEP 3: Connect Success */}
          {step === 3 && (
            <motion.div
              key="step3"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center py-6"
            >
              <div className="relative mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="w-24 h-24 rounded-full bg-gradient-to-tr from-accent-indigo to-accent-rose flex items-center justify-center shadow-lg shadow-accent-rose/20 relative z-10"
                >
                  <HeartHandshake className="w-12 h-12 text-white" />
                </motion.div>
                <motion.div
                  animate={{
                    scale: [1, 1.6, 1],
                    opacity: [0.5, 0, 0.5]
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 w-24 h-24 rounded-full bg-accent-rose/25 filter blur-md -z-10"
                />
              </div>

              <h2 className="font-heading font-black text-3xl mb-2 text-center text-gradient-rose">Connected Successfully!</h2>
              <p className="text-gray-300 text-sm max-w-sm text-center leading-relaxed mb-8">
                Your spaces are now linked! You and <strong>{partner?.displayName || 'your partner'}</strong> share a private, real-time workspace.
              </p>

              <button
                onClick={() => navigate('/dashboard')}
                className="w-full max-w-xs py-4 rounded-xl bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan text-white font-bold hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-accent-indigo/20"
              >
                Enter Couple Space
                <ArrowRight className="w-4 h-4 animate-bounce-horizontal" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

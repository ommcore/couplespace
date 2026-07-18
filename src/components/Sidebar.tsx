import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, FileText, Mail, Sparkles, Image, Hourglass, 
  Calendar, Smile, Timer, Gamepad2, Music, CheckSquare, Film, 
  Settings, LogOut, Heart, Menu, X, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { isFirebaseAvailable } from '../services/firebase';

export const Sidebar: React.FC = () => {
  const { user, partner, logout, switchActiveUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuGroups = [
    {
      title: 'Home',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ]
    },
    {
      title: 'Memory & Words',
      items: [
        { path: '/notes', label: 'Shared Notes', icon: FileText },
        { path: '/letters', label: 'Love Letters', icon: Mail },
        { path: '/timeline', label: 'Our Timeline', icon: Sparkles },
        { path: '/gallery', label: 'Memory Gallery', icon: Image },
      ]
    },
    {
      title: 'Shared Life',
      items: [
        { path: '/calendar', label: 'Calendar', icon: Calendar },
        { path: '/mood', label: 'Mood Tracker', icon: Smile },
        { path: '/interactions', label: 'Interactions', icon: Heart },
        { path: '/focus', label: 'Focus Space', icon: Timer },
      ]
    },
    {
      title: 'Entertainment & Lists',
      items: [
        { path: '/games', label: 'Mini Games', icon: Gamepad2 },
        { path: '/music', label: 'Music Hub', icon: Music },
        { path: '/bucketlist', label: 'Bucket List', icon: CheckSquare },
        { path: '/movies', label: 'Watchlist', icon: Film },
        { path: '/countdowns', label: 'Countdowns', icon: Hourglass },
      ]
    },
  ];

  const bottomItems = [
    { path: '/profile', label: 'Settings', icon: Settings }
  ];

  // Flat list for mobile quick navigation (top 4 + more drawer)
  const mobileQuickItems = [
    { path: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { path: '/notes', label: 'Notes', icon: FileText },
    { path: '/interactions', label: 'Connect', icon: Heart },
    { path: '/gallery', label: 'Gallery', icon: Image },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-72 h-screen fixed left-0 top-0 border-r border-glass-border bg-background-secondary/40 backdrop-blur-xl p-6 overflow-y-auto z-40 select-none">
        {/* LOGO */}
        <div className="flex items-center gap-3 px-2 py-4 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-accent-indigo via-accent-blue to-accent-cyan flex items-center justify-center shadow-lg shadow-accent-indigo/20">
            <Heart className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg leading-tight tracking-wider bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              COUPLE SPACE
            </h1>
            {user?.spaceId && (
              <span className="text-[10px] text-accent-cyan/80 font-mono tracking-widest uppercase">
                Connected Space
              </span>
            )}
          </div>
        </div>

        {/* MOCK DEVELOPER TOGGLE */}
        {!isFirebaseAvailable && (
          <div className="mb-6 px-3 py-2.5 rounded-2xl bg-accent-indigo/10 border border-accent-indigo/20 flex flex-col gap-1.5 text-left">
            <span className="text-[10px] font-semibold text-accent-indigo tracking-wider uppercase font-sans">
              Dev Simulation Mode
            </span>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Acting as: <strong className="text-white">{user?.displayName}</strong></span>
              <button 
                onClick={() => switchActiveUser(user?.uid === 'user-a' ? 'user-b' : 'user-a')}
                className="px-2 py-0.5 rounded-lg bg-accent-indigo text-white hover:bg-accent-blue transition-colors text-[10px]"
              >
                Switch Partner
              </button>
            </div>
          </div>
        )}

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 flex flex-col gap-6">
          {menuGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-gray-500 tracking-widest uppercase px-3 mb-1 font-heading">
                {group.title}
              </span>
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all group relative ${
                      isActive 
                        ? 'bg-gradient-to-r from-accent-indigo/15 to-accent-blue/10 text-white border border-accent-indigo/35 shadow-md shadow-accent-indigo/5' 
                        : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className={`w-4 h-4 transition-colors ${isActive ? 'text-accent-indigo' : 'text-gray-400 group-hover:text-white'}`} />
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.div 
                          layoutId="activeIndicator"
                          className="absolute right-3 w-1.5 h-1.5 rounded-full bg-accent-indigo"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* USER PROFILE INFO & LOGOUT */}
        <div className="border-t border-glass-border pt-4 mt-6 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2">
            <div className="relative">
              <img 
                src={user?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&q=80'} 
                alt={user?.displayName} 
                className="w-10 h-10 rounded-full object-cover ring-2 ring-accent-indigo/40"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-background-primary" />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-semibold text-white truncate">{user?.displayName}</p>
              <p className="text-xs text-gray-400 truncate">Partner: {partner?.displayName || 'Waiting...'}</p>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {bottomItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-gradient-to-r from-accent-indigo/15 to-accent-blue/10 text-white border border-accent-indigo/35' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            ))}
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all text-left border border-transparent"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE BOTTOM NAV BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 border-t border-glass-border bg-background-secondary/85 backdrop-blur-lg flex items-center justify-around px-4 z-40 select-none pb-safe">
        {mobileQuickItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                isActive ? 'text-accent-indigo' : 'text-gray-400'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] mt-0.5 font-medium">{item.label}</span>
          </NavLink>
        ))}
        {/* MORE NAV DRAWER TOGGLE */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center w-12 h-12 rounded-xl text-gray-400"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 font-medium">Menu</span>
        </button>
      </div>

      {/* MOBILE MORE MENU OVERLAY DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="lg:hidden fixed inset-0 z-50 bg-background-primary/95 backdrop-blur-2xl overflow-y-auto pb-8"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-accent-indigo to-accent-cyan flex items-center justify-center">
                    <Heart className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-heading font-bold text-lg tracking-wider">COUPLE SPACE</span>
                </div>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-glass-border hover:bg-white/10"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Developer toggle on mobile */}
              {!isFirebaseAvailable && (
                <div className="mb-6 px-4 py-3 rounded-2xl bg-accent-indigo/10 border border-accent-indigo/20 flex flex-col gap-2 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-accent-indigo tracking-wider uppercase">
                      Dev Simulation Mode
                    </span>
                    <button 
                      onClick={() => {
                        switchActiveUser(user?.uid === 'user-a' ? 'user-b' : 'user-a');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-accent-indigo text-white text-xs font-medium"
                    >
                      Swap Acting User
                    </button>
                  </div>
                  <p className="text-xs text-gray-300">
                    Currently acting as: <strong className="text-white">{user?.displayName}</strong>
                  </p>
                </div>
              )}

              {/* Full Links Grid */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                {menuGroups.flatMap(g => g.items).map((item) => (
                  <button
                    key={item.path}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(item.path);
                    }}
                    className={`flex flex-col items-start p-4 rounded-2xl border text-left transition-all ${
                      location.pathname === item.path
                        ? 'bg-gradient-to-tr from-accent-indigo/25 to-accent-blue/10 border-accent-indigo/50 text-white'
                        : 'bg-white/5 border-glass-border text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 mb-2 ${location.pathname === item.path ? 'text-accent-indigo' : 'text-gray-400'}`} />
                    <span className="text-sm font-semibold">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Actions & Settings */}
              <div className="flex flex-col gap-3 border-t border-glass-border pt-6">
                <div className="flex items-center gap-3 px-2 mb-2 text-left">
                  <img 
                    src={user?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&q=80'} 
                    alt={user?.displayName} 
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-accent-indigo/40"
                  />
                  <div>
                    <p className="text-base font-bold text-white leading-none">{user?.displayName}</p>
                    <p className="text-xs text-gray-400 mt-1">Partner: {partner?.displayName || 'Waiting...'}</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/profile');
                  }}
                  className="flex items-center justify-between w-full p-4 rounded-xl bg-white/5 border border-glass-border text-gray-300"
                >
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-gray-400" />
                    <span className="text-sm font-medium">Settings & Theme</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-semibold">Sign Out</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/db';
import { CalendarEvent } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Calendar, Plus, ChevronLeft, ChevronRight, Clock, 
  Trash2, X, AlertCircle, Heart, Film, Plane, Sparkles, Phone 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayEvents, setSelectedDayEvents] = useState<CalendarEvent[]>([]);
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [category, setCategory] = useState<CalendarEvent['category']>('date');
  const [color, setColor] = useState('#6366F1');
  const [remindMe, setRemindMe] = useState(true);

  const categories = [
    { value: 'date', label: 'Date Night', icon: Heart, defaultColor: '#EC4899' },
    { value: 'movie', label: 'Movie Night', icon: Film, defaultColor: '#3B82F6' },
    { value: 'trip', label: 'Trip/Travel', icon: Plane, defaultColor: '#06B6D4' },
    { value: 'anniversary', label: 'Anniversary', icon: Sparkles, defaultColor: '#8B5CF6' },
    { value: 'call', label: 'Video Call', icon: Phone, defaultColor: '#10B981' },
    { value: 'birthday', label: 'Birthday', icon: Heart, defaultColor: '#F59E0B' },
    { value: 'other', label: 'Other Event', icon: Calendar, defaultColor: '#6B7280' }
  ];

  const colors = ['#EC4899', '#3B82F6', '#06B6D4', '#8B5CF6', '#10B981', '#F59E0B', '#6B7280'];

  const loadEvents = () => {
    setEvents(dbService.getEvents());
  };

  useEffect(() => {
    loadEvents();

    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'CALENDAR_UPDATED') {
        loadEvents();
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startTime || !endTime) {
      toast.error('Please enter a title, start, and end time');
      return;
    }

    dbService.saveEvent({
      id: '',
      title,
      description,
      start: startTime,
      end: endTime,
      category,
      color,
      remindMe
    });

    toast.success('Event scheduled! 📅');
    
    // Reset Form
    setTitle('');
    setDescription('');
    setStartTime('');
    setEndTime('');
    setCategory('date');
    setColor('#EC4899');
    setRemindMe(true);
    setAddModalOpen(false);
    loadEvents();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.deleteEvent(id);
    loadEvents();
    setSelectedDayEvents(prev => prev.filter(ev => ev.id !== id));
    toast.success('Event cancelled');
  };

  // Helper calendar matrix calculation
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const generateMonthDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay(); // day of week
    const totalDays = getDaysInMonth(year, month);
    const prevMonthTotalDays = getDaysInMonth(year, month - 1);

    const days: { date: Date; isCurrentMonth: boolean; dateStr: string }[] = [];

    // Prev month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthTotalDays - i);
      days.push({
        date: d,
        isCurrentMonth: false,
        dateStr: d.toISOString().substring(0, 10)
      });
    }

    // Current month
    for (let i = 1; i <= totalDays; i++) {
      const d = new Date(year, month, i);
      days.push({
        date: d,
        isCurrentMonth: true,
        dateStr: d.toISOString().substring(0, 10)
      });
    }

    // Next month padding (pad to fill matrix grid rows of 7)
    const totalGrid = Math.ceil(days.length / 7) * 7;
    const remaining = totalGrid - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      days.push({
        date: d,
        isCurrentMonth: false,
        dateStr: d.toISOString().substring(0, 10)
      });
    }

    return days;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleCellClick = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    const dayEvents = events.filter(e => e.start.startsWith(dateStr));
    setSelectedDayEvents(dayEvents);
    
    // Autofill form date
    setStartTime(`${dateStr}T19:00`);
    setEndTime(`${dateStr}T21:00`);
  };

  const getEventsForDay = (dateStr: string) => {
    return events.filter(e => e.start.startsWith(dateStr));
  };

  const getCategoryIcon = (cat: string) => {
    const matched = categories.find(c => c.value === cat);
    if (matched) {
      const Icon = matched.icon;
      return <Icon className="w-3.5 h-3.5" />;
    }
    return <Calendar className="w-3.5 h-3.5" />;
  };

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthDays = generateMonthDays();

  // Upcoming Events filter (next 14 days)
  const upcomingEvents = [...events]
    .filter(e => new Date(e.start).getTime() >= Date.now() - 3600000 * 24)
    .sort((a,b) => a.start.localeCompare(b.start))
    .slice(0, 5);

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Shared Calendar</h2>
          <p className="text-gray-400 text-sm mt-1">Schedule video chats, movie watchlists, and upcoming trips together.</p>
        </div>
        <button
          onClick={() => {
            setSelectedDateStr(new Date().toISOString().substring(0, 10));
            setStartTime(`${new Date().toISOString().substring(0, 11)}19:00`);
            setEndTime(`${new Date().toISOString().substring(0, 11)}21:00`);
            setAddModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent-indigo via-accent-blue to-accent-cyan text-white hover:scale-105 transition-all flex items-center gap-1.5 shadow-lg shadow-accent-indigo/25 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" /> Schedule Event
        </button>
      </header>

      {/* INNER GRID */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-6 md:p-8 overflow-y-auto">
        
        {/* LEFT COLUMN: UPCOMING EVENTS SIDEBAR */}
        <div className="lg:col-span-1 flex flex-col gap-4 text-left">
          <GlassCard hoverable={false} className="border-glass-border">
            <h3 className="font-heading font-extrabold text-base text-white mb-4">
              Upcoming Events
            </h3>
            <div className="flex flex-col gap-3">
              {upcomingEvents.length > 0 ? (
                upcomingEvents.map(e => (
                  <div 
                    key={e.id}
                    className="p-3 rounded-xl border border-glass-border bg-white/5 flex gap-2.5 items-start"
                  >
                    <div 
                      className="w-7 h-7 rounded-lg flex items-center justify-center border border-white/10 mt-0.5"
                      style={{ backgroundColor: e.color }}
                    >
                      {getCategoryIcon(e.category)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate leading-tight">{e.title}</p>
                      <p className="text-[10px] text-gray-400 mt-1 font-mono">
                        {new Date(e.start).toLocaleDateString([], { month: 'short', day: 'numeric' })} @ {new Date(e.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-gray-500 gap-1">
                  <AlertCircle className="w-8 h-8 opacity-30 text-accent-indigo" />
                  <span className="text-xs">No upcoming events</span>
                </div>
              )}
            </div>
          </GlassCard>

          {/* DAY DETAILS POP PANEL */}
          {selectedDateStr && (
            <GlassCard hoverable={false} className="border-glass-border">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-gray-400 tracking-wider font-mono">
                  {new Date(selectedDateStr).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </span>
                <button 
                  onClick={() => setAddModalOpen(true)}
                  className="px-2 py-1 rounded bg-accent-indigo/10 border border-accent-indigo/30 hover:bg-accent-indigo text-white transition-colors text-[10px]"
                >
                  + Add Event
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
                {selectedDayEvents.length > 0 ? (
                  selectedDayEvents.map(e => (
                    <div 
                      key={e.id}
                      className="p-3 rounded-xl border border-glass-border bg-white/5 flex items-center justify-between group"
                    >
                      <div className="flex gap-2 items-center min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: e.color }} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate leading-none">{e.title}</p>
                          <span className="text-[9px] text-gray-400 font-mono mt-1 block">
                            {new Date(e.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={(evt) => handleDelete(e.id, evt)}
                        className="p-1 text-gray-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-500 py-3">No events scheduled for this day.</p>
                )}
              </div>
            </GlassCard>
          )}
        </div>

        {/* RIGHT COLUMN: MONTH GRID VIEW */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <GlassCard hoverable={false} className="border-glass-border flex-1 flex flex-col justify-between">
            {/* Header controls */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading font-black text-xl text-white">
                {monthName}
              </h3>
              <div className="flex gap-1 bg-white/5 border border-glass-border rounded-xl p-1">
                <button 
                  onClick={handlePrevMonth}
                  className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-4.5 h-4.5" />
                </button>
                <button 
                  onClick={handleNextMonth}
                  className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Weekdays labels */}
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-gray-500 mb-2 font-heading uppercase tracking-wider">
              {weekdays.map(d => <span key={d}>{d}</span>)}
            </div>

            {/* Cells grid matrix */}
            <div className="grid grid-cols-7 gap-2 flex-1">
              {monthDays.map((day, idx) => {
                const dayEvents = getEventsForDay(day.dateStr);
                const isSelected = selectedDateStr === day.dateStr;
                const isToday = new Date().toISOString().substring(0, 10) === day.dateStr;

                return (
                  <div
                    key={idx}
                    onClick={() => handleCellClick(day.dateStr)}
                    className={`min-h-[70px] p-2 rounded-2xl border text-left flex flex-col justify-between cursor-pointer transition-all ${
                      day.isCurrentMonth ? 'text-white' : 'text-gray-600 border-transparent bg-white/[0.01]'
                    } ${
                      isSelected ? 'border-accent-indigo bg-accent-indigo/5' : (day.isCurrentMonth ? 'border-glass-border hover:bg-white/5' : '')
                    } ${
                      isToday && !isSelected ? 'ring-2 ring-accent-cyan/35' : ''
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-bold font-mono">
                      <span>{day.date.getDate()}</span>
                      {isToday && <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan" />}
                    </div>

                    {/* Events dots */}
                    <div className="flex flex-wrap gap-1 mt-1 max-w-full overflow-hidden">
                      {dayEvents.slice(0, 3).map(e => (
                        <span 
                          key={e.id} 
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: e.color }}
                          title={e.title}
                        />
                      ))}
                      {dayEvents.length > 3 && (
                        <span className="text-[8px] font-bold text-gray-500 leading-none">+{dayEvents.length - 3}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>

      </div>

      {/* SCHEDULE EVENT MODAL */}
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

              <h3 className="font-heading font-bold text-xl mb-4 text-white">Schedule Event</h3>
              
              <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
                
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Event Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Weekly Video Call ☕"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 px-1">Description (Optional)</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Chatting about Paris itinerary"
                    className="w-full px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl focus:outline-none focus:border-accent-indigo text-xs"
                  />
                </div>

                {/* Start & End Times */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-400 px-1">Start Date & Time</label>
                    <input
                      type="datetime-local"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-400 px-1">End Date & Time</label>
                    <input
                      type="datetime-local"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>
                </div>

                {/* Category & Accent color */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Category */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-400 px-1">Event Type</label>
                    <select
                      value={category}
                      onChange={(e) => {
                        const val = e.target.value as any;
                        setCategory(val);
                        // Auto match color
                        const catInfo = categories.find(c => c.value === val);
                        if (catInfo) setColor(catInfo.defaultColor);
                      }}
                      className="bg-background-primary border border-glass-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                    >
                      {categories.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Accent Color picker */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-semibold text-gray-400 px-1">Category Color</label>
                    <div className="flex flex-wrap gap-1.5 items-center mt-2.5">
                      {colors.map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setColor(c)}
                          className={`w-4 h-4 rounded-full border-2 transition-transform hover:scale-125 ${color === c ? 'border-white scale-110' : 'border-transparent'}`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Remind me check */}
                <div className="flex items-center gap-2 px-1">
                  <input
                    type="checkbox"
                    id="remindMe"
                    checked={remindMe}
                    onChange={(e) => setRemindMe(e.target.checked)}
                    className="rounded border-glass-border bg-white/5 text-accent-indigo focus:ring-0 w-4 h-4"
                  />
                  <label htmlFor="remindMe" className="text-xs text-gray-400 select-none cursor-pointer">
                    Send notification reminder to partner
                  </label>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 mt-2 bg-gradient-to-r from-accent-indigo to-accent-blue rounded-xl text-white font-bold hover:scale-[1.02] active:scale-95 transition-all text-xs"
                >
                  Schedule Event
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

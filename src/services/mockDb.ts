import { 
  UserProfile, Note, LoveLetter, Milestone, Memory, Countdown, 
  CalendarEvent, MoodLog, DailyQuestion, SongItem, BucketListItem, 
  WatchlistItem, FocusSession, AppNotification, GameState 
} from '../types';

// Helper to generate IDs
const uuid = () => Math.random().toString(36).substring(2, 9);

// Create Broadcast Channel for cross-tab syncing
const SYNC_CHANNEL = 'couple-space-sync-v1';
let syncChannel: BroadcastChannel | null = null;
try {
  if (typeof window !== 'undefined' && window.BroadcastChannel) {
    syncChannel = new BroadcastChannel(SYNC_CHANNEL);
  }
} catch (e) {
  console.warn('BroadcastChannel not supported or failed to initialize', e);
}

// Default Seed Data
const DEFAULT_PARTNER_A: UserProfile = {
  uid: 'user-a',
  email: 'alex@couplespace.app',
  displayName: 'Alex',
  photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
  bio: 'Living in New York 🗽. Coffee lover and frontend developer.',
  location: 'New York, USA',
  timezone: 'America/New York',
  languages: ['English', 'Spanish'],
  favorites: {
    food: 'Sushi 🍣',
    movie: 'Interstellar 🚀',
    song: 'Midnight City - M83',
    place: 'Central Park'
  },
  inviteCode: 'ALEX123',
  partnerUid: 'user-b',
  partnerName: 'Taylor',
  partnerPhotoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
  spaceId: 'space-abc',
  streak: 15,
  lastActive: Date.now()
};

const DEFAULT_PARTNER_B: UserProfile = {
  uid: 'user-b',
  email: 'taylor@couplespace.app',
  displayName: 'Taylor',
  photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
  bio: 'Living in London 🇬🇧. Architect, tea lover, and vinyl collector.',
  location: 'London, UK',
  timezone: 'Europe/London',
  languages: ['English', 'French'],
  favorites: {
    food: 'Pasta 🍝',
    movie: 'About Time ⏳',
    song: 'Lover - Taylor Swift',
    place: 'The London Eye'
  },
  inviteCode: 'TAYL456',
  partnerUid: 'user-a',
  partnerName: 'Alex',
  partnerPhotoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
  spaceId: 'space-abc',
  streak: 15,
  lastActive: Date.now()
};

const DEFAULT_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'Our Bucket List Ideas 📝',
    content: '### Destinations\n* Visit Kyoto for cherry blossom season 🌸\n* Road trip across Iceland 🇮🇸\n* Stay in an overwater bungalow in Bora Bora 🏝️\n\n### Activities\n* Go skydiving together (Alex is scared but promised!)\n* Take a cooking class in Rome 🍝',
    folder: 'General',
    pinned: true,
    archived: false,
    color: '#6366F1',
    updatedAt: Date.now() - 3600000 * 2,
    updatedBy: 'user-a'
  },
  {
    id: 'note-2',
    title: 'Grocery List 🛒',
    content: '- Almond milk 🥛\n- Avocados 🥑\n- Matcha powder 🍵\n- Salmon 🐟\n- Chocolate chip cookies 🍪',
    folder: 'Daily',
    pinned: false,
    archived: false,
    color: '#06B6D4',
    updatedAt: Date.now() - 3600000 * 24,
    updatedBy: 'user-b'
  }
];

const DEFAULT_LETTERS: LoveLetter[] = [
  {
    id: 'letter-1',
    title: 'Miss you a little extra today',
    content: 'Dear Alex,\n\nI woke up this morning wishing we didn\'t have an ocean between us. The weather in London is grey and rainy as usual, and it made me think of that rainy afternoon we spent drinking hot cocoa in that tiny cafe in Brooklyn.\n\nOnly 45 days until our next flight. I am counting down every single second.\n\nAlways yours,\nTaylor',
    theme: 'parchment',
    status: 'sent',
    createdAt: Date.now() - 3600000 * 48,
    from: 'user-b',
    to: 'user-a',
    isRead: true,
    favorite: true
  },
  {
    id: 'letter-2',
    title: 'Draft - Surprise note',
    content: 'Hey Taylor, just thinking about you and wanted to write this...',
    theme: 'stars',
    status: 'draft',
    createdAt: Date.now() - 3600000,
    from: 'user-a',
    to: 'user-b',
    isRead: false,
    favorite: false
  }
];

const DEFAULT_MILESTONES: Milestone[] = [
  {
    id: 'm-1',
    title: 'First Message Sent 💬',
    description: 'We started talking on that dating app. Alex sent the first message asking about Taylor\'s vinyl collection.',
    date: '2024-04-12',
    category: 'custom'
  },
  {
    id: 'm-2',
    title: 'First Video Call 📞',
    description: 'A call that was supposed to last 30 minutes ended up lasting 7 hours! We talked until sunrise.',
    date: '2024-04-18',
    category: 'call'
  },
  {
    id: 'm-3',
    title: 'The First Date (In Person) ✈️',
    description: 'Taylor flew to New York. We met under the clock at Grand Central Terminal. It felt surreal!',
    date: '2024-06-15',
    category: 'date'
  },
  {
    id: 'm-4',
    title: 'Our Anniversary ❤️',
    description: 'We sat on the beach in Montauk and decided to make things official, promising to navigate the distance together.',
    date: '2024-06-20',
    category: 'anniversary'
  },
  {
    id: 'm-5',
    title: 'First Trip Together: Paris 🗼',
    description: 'A magical week walking around Montmartre, eating croissants, and taking photos by the Seine.',
    date: '2025-02-14',
    category: 'trip'
  }
];

const DEFAULT_MEMORIES: Memory[] = [
  {
    id: 'mem-1',
    caption: 'First sunset together in Montauk. Unforgettable evening 🌅',
    photoUrl: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80',
    album: 'Summer 2024',
    date: '2024-06-20',
    likes: ['user-a', 'user-b'],
    favorite: true,
    createdAt: Date.now() - 3600000 * 200
  },
  {
    id: 'mem-2',
    caption: 'Cozy vinyl session in London. Taylor showing off the vintage turntable 🎶',
    photoUrl: 'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=800&q=80',
    album: 'London Winter',
    date: '2024-12-25',
    likes: ['user-a'],
    favorite: false,
    createdAt: Date.now() - 3600000 * 100
  },
  {
    id: 'mem-3',
    caption: 'Eiffel Tower at night. Pure magic ✨',
    photoUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    album: 'Paris Valentine',
    date: '2025-02-15',
    likes: ['user-a', 'user-b'],
    favorite: true,
    createdAt: Date.now() - 3600000 * 50
  }
];

const DEFAULT_COUNTDOWNS: Countdown[] = [
  {
    id: 'count-1',
    title: 'Next Meeting in London ✈️',
    targetDate: new Date(Date.now() + 45 * 24 * 3600 * 1000).toISOString().substring(0, 16),
    category: 'meeting',
    color: '#6366F1'
  },
  {
    id: 'count-2',
    title: 'Our 2 Year Anniversary 🎉',
    targetDate: '2026-06-20T00:00',
    category: 'anniversary',
    color: '#EC4899'
  }
];

const DEFAULT_EVENTS: CalendarEvent[] = [
  {
    id: 'ev-1',
    title: 'Watch Movie Together 🍿',
    description: 'We are watching Interstellar! Fire up the Discord call.',
    start: new Date(Date.now() + 24 * 3600 * 1000).toISOString().substring(0, 11) + '20:00',
    end: new Date(Date.now() + 24 * 3600 * 1000).toISOString().substring(0, 11) + '23:00',
    category: 'movie',
    color: '#3B82F6',
    remindMe: true
  },
  {
    id: 'ev-2',
    title: 'Virtual Coffee Date ☕',
    description: 'Catch up before work starts for Alex.',
    start: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().substring(0, 11) + '09:00',
    end: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().substring(0, 11) + '10:00',
    category: 'call',
    color: '#06B6D4',
    remindMe: false
  }
];

const DEFAULT_MOODS: MoodLog[] = [
  {
    id: 'mood-1',
    userUid: 'user-b',
    mood: '😊',
    note: 'Felt really productive today at the studio!',
    date: new Date(Date.now() - 24 * 3600 * 1000).toISOString().substring(0, 10),
    timestamp: Date.now() - 24 * 3600 * 1000
  },
  {
    id: 'mood-2',
    userUid: 'user-a',
    mood: '🥰',
    note: 'Loved our video call last night.',
    date: new Date(Date.now() - 24 * 3600 * 1000).toISOString().substring(0, 10),
    timestamp: Date.now() - 24 * 3600 * 1000 + 100
  }
];

const DEFAULT_DAILY_QUESTIONS: DailyQuestion[] = [
  {
    id: new Date().toISOString().substring(0, 10),
    question: 'What is one small thing your partner did recently that made you smile?',
    answers: {
      'user-b': 'Alex sent me a surprise coffee delivery in the morning!'
    },
    answeredAt: {
      'user-b': Date.now() - 3600000 * 3
    }
  },
  {
    id: new Date(Date.now() - 24 * 3600 * 1000).toISOString().substring(0, 10),
    question: 'What is your absolute dream destination to visit together once the distance is closed?',
    answers: {
      'user-a': 'I want to rent a small cottage in the Swiss Alps and just hike all day.',
      'user-b': 'Totally Swiss Alps! With a cozy fireplace inside.'
    },
    answeredAt: {
      'user-a': Date.now() - 24 * 3600 * 1000,
      'user-b': Date.now() - 24 * 3600 * 1000 + 5000
    }
  }
];

const DEFAULT_PLAYLIST: SongItem[] = [
  {
    id: 'song-1',
    title: 'Midnight City',
    artist: 'M83',
    album: 'Hurry Up, We\'re Dreaming',
    url: 'https://open.spotify.com/track/1eyZp2GMYilnnV2WulR5oi',
    category: 'chill',
    addedBy: 'user-a',
    createdAt: Date.now() - 3600000 * 300
  },
  {
    id: 'song-2',
    title: 'Lover',
    artist: 'Taylor Swift',
    album: 'Lover',
    url: 'https://open.spotify.com/track/1dGr142s3JjV61SDyvUoZ8',
    category: 'romantic',
    addedBy: 'user-b',
    createdAt: Date.now() - 3600000 * 200
  }
];

const DEFAULT_BUCKET_LIST: BucketListItem[] = [
  {
    id: 'bl-1',
    title: 'Eat ramen in Tokyo 🍜',
    description: 'Find a tiny, hidden ramen shop and enjoy authentic ramen.',
    category: 'experiences',
    priority: 'high',
    completed: false
  },
  {
    id: 'bl-2',
    title: 'Adopt a puppy together 🐶',
    description: 'Once we live in the same city, we\'ll adopt a golden retriever.',
    category: 'goals',
    priority: 'medium',
    completed: false
  },
  {
    id: 'bl-3',
    title: 'See the Northern Lights 🌌',
    description: 'Trip to Iceland or Norway in winter.',
    category: 'places',
    priority: 'high',
    completed: false
  }
];

const DEFAULT_MOVIES: WatchlistItem[] = [
  {
    id: 'mov-1',
    title: 'Your Name',
    type: 'anime',
    watchTogether: true,
    rating: 5,
    review: 'Masterpiece. The visuals and soundtrack are incredible, and the connection theme is perfect for us.',
    status: 'completed',
    addedBy: 'user-b'
  },
  {
    id: 'mov-2',
    title: 'Succession',
    type: 'series',
    watchTogether: true,
    rating: 0,
    status: 'watchlist',
    addedBy: 'user-a'
  }
];

const DEFAULT_FOCUS: FocusSession = {
  spaceId: 'space-abc',
  isActive: false,
  startTime: 0,
  duration: 1500, // 25 min default
  mode: 'focus',
  startedBy: ''
};

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Love Letter Received 💌',
    body: 'Taylor sent you a love letter: "Miss you a little extra today"',
    type: 'letter',
    timestamp: Date.now() - 3600000 * 48,
    read: true
  }
];

const DEFAULT_GAMES: GameState = {
  rps: {},
  quizzes: {
    'quiz-1': {
      id: 'quiz-1',
      title: 'Our Memories Compatibility',
      type: 'memory',
      questions: [
        {
          question: 'Where did we meet for our first in-person date?',
          options: ['Central Park', 'Grand Central Clock', 'Eiffel Tower', 'Heathrow Airport']
        },
        {
          question: 'What was the first movie we watched together?',
          options: ['Interstellar', 'About Time', 'Your Name', 'The Notebook']
        }
      ],
      player1Answers: [1, 0],
      player2Answers: [1, 0],
      completed: true
    }
  }
};

// Initial local storage hydration helper
const getStored = <T>(key: string, def: T): T => {
  try {
    const val = localStorage.getItem(`couple_space_${key}`);
    return val ? JSON.parse(val) : def;
  } catch (e) {
    return def;
  }
};

const setStored = (key: string, data: any) => {
  localStorage.setItem(`couple_space_${key}`, JSON.stringify(data));
};

// Local cache
let currentSpaceId = 'space-abc';
let activeUserUid = 'user-a'; // Initial default, can be toggled in profile

// Event Subscribers List
type ChangeCallback = (type: string, data: any) => void;
const subscribers: Set<ChangeCallback> = new Set();

export const mockDb = {
  // Subscribe to real-time events
  subscribe(callback: ChangeCallback) {
    subscribers.add(callback);
    return () => {
      subscribers.delete(callback);
    };
  },

  // Broadcast event helper
  broadcast(type: string, data: any, forceSyncSelf = false) {
    if (syncChannel) {
      syncChannel.postMessage({ type, data, sender: activeUserUid });
    }
    if (forceSyncSelf) {
      subscribers.forEach(cb => cb(type, data));
    }
  },

  // Toggle user context for debugging / side-by-side tabs
  getActiveUser(): UserProfile {
    const user = getStored<UserProfile>(`user_${activeUserUid}`, activeUserUid === 'user-a' ? DEFAULT_PARTNER_A : DEFAULT_PARTNER_B);
    return user;
  },

  getPartnerUser(): UserProfile {
    const partnerId = activeUserUid === 'user-a' ? 'user-b' : 'user-a';
    const partner = getStored<UserProfile>(`user_${partnerId}`, partnerId === 'user-a' ? DEFAULT_PARTNER_A : DEFAULT_PARTNER_B);
    return partner;
  },

  switchUser(uid: 'user-a' | 'user-b') {
    activeUserUid = uid;
    this.broadcast('USER_CONTEXT_SWITCHED', uid, true);
  },

  // Get user profile
  getUserProfile(uid: string): UserProfile {
    return getStored<UserProfile>(`user_${uid}`, uid === 'user-a' ? DEFAULT_PARTNER_A : DEFAULT_PARTNER_B);
  },

  updateUserProfile(uid: string, profile: Partial<UserProfile>): UserProfile {
    const current = this.getUserProfile(uid);
    const updated = { ...current, ...profile };
    setStored(`user_${uid}`, updated);
    
    // Auto sync names/avatars in relationship configs
    if (uid === 'user-a') {
      const partner = this.getUserProfile('user-b');
      partner.partnerName = updated.displayName;
      partner.partnerPhotoURL = updated.photoURL;
      setStored('user_user-b', partner);
    } else {
      const partner = this.getUserProfile('user-a');
      partner.partnerName = updated.displayName;
      partner.partnerPhotoURL = updated.photoURL;
      setStored('user_user-a', partner);
    }

    this.broadcast('USER_UPDATED', { uid, profile }, true);
    return updated;
  },

  // Notes Services
  getNotes(): Note[] {
    return getStored<Note[]>('notes', DEFAULT_NOTES).filter(n => !n.archived);
  },

  getArchivedNotes(): Note[] {
    return getStored<Note[]>('notes', DEFAULT_NOTES).filter(n => n.archived);
  },

  saveNote(note: Partial<Note> & { id?: string }): Note {
    const notes = getStored<Note[]>('notes', DEFAULT_NOTES);
    let resultNote: Note;

    if (note.id) {
      const idx = notes.findIndex(n => n.id === note.id);
      if (idx !== -1) {
        notes[idx] = { ...notes[idx], ...note, updatedAt: Date.now(), updatedBy: activeUserUid } as Note;
        resultNote = notes[idx];
      } else {
        resultNote = { ...note, id: uuid(), pinned: false, archived: false, color: '#6366F1', folder: 'General', updatedAt: Date.now(), updatedBy: activeUserUid } as Note;
        notes.push(resultNote);
      }
    } else {
      resultNote = { ...note, id: uuid(), pinned: false, archived: false, color: '#6366F1', folder: 'General', updatedAt: Date.now(), updatedBy: activeUserUid } as Note;
      notes.push(resultNote);
    }

    setStored('notes', notes);
    this.broadcast('NOTES_UPDATED', notes, true);
    return resultNote;
  },

  deleteNote(id: string) {
    const notes = getStored<Note[]>('notes', DEFAULT_NOTES).filter(n => n.id !== id);
    setStored('notes', notes);
    this.broadcast('NOTES_UPDATED', notes, true);
  },

  // Love Letters Services
  getLetters(): LoveLetter[] {
    return getStored<LoveLetter[]>('letters', DEFAULT_LETTERS);
  },

  saveLetter(letter: Partial<LoveLetter> & { id?: string }): LoveLetter {
    const letters = getStored<LoveLetter[]>('letters', DEFAULT_LETTERS);
    let resultLetter: LoveLetter;

    if (letter.id) {
      const idx = letters.findIndex(l => l.id === letter.id);
      if (idx !== -1) {
        letters[idx] = { ...letters[idx], ...letter } as LoveLetter;
        resultLetter = letters[idx];
      } else {
        resultLetter = { ...letter, id: uuid(), isRead: false, favorite: false, createdAt: Date.now(), from: activeUserUid, to: activeUserUid === 'user-a' ? 'user-b' : 'user-a' } as LoveLetter;
        letters.push(resultLetter);
      }
    } else {
      resultLetter = { ...letter, id: uuid(), isRead: false, favorite: false, createdAt: Date.now(), from: activeUserUid, to: activeUserUid === 'user-a' ? 'user-b' : 'user-a' } as LoveLetter;
      letters.push(resultLetter);
    }

    setStored('letters', letters);
    this.broadcast('LETTERS_UPDATED', letters, true);

    // If sent, trigger notification
    if (resultLetter.status === 'sent') {
      this.addNotification({
        title: 'Love Letter Received 💌',
        body: `${this.getActiveUser().displayName} sent you a love letter: "${resultLetter.title}"`,
        type: 'letter',
        meta: { letterId: resultLetter.id }
      });
    }

    return resultLetter;
  },

  markLetterAsRead(id: string) {
    const letters = getStored<LoveLetter[]>('letters', DEFAULT_LETTERS);
    const idx = letters.findIndex(l => l.id === id);
    if (idx !== -1) {
      letters[idx].isRead = true;
      setStored('letters', letters);
      this.broadcast('LETTERS_UPDATED', letters, true);
    }
  },

  toggleLetterFavorite(id: string) {
    const letters = getStored<LoveLetter[]>('letters', DEFAULT_LETTERS);
    const idx = letters.findIndex(l => l.id === id);
    if (idx !== -1) {
      letters[idx].favorite = !letters[idx].favorite;
      setStored('letters', letters);
      this.broadcast('LETTERS_UPDATED', letters, true);
    }
  },

  deleteLetter(id: string) {
    const letters = getStored<LoveLetter[]>('letters', DEFAULT_LETTERS).filter(l => l.id !== id);
    setStored('letters', letters);
    this.broadcast('LETTERS_UPDATED', letters, true);
  },

  // Milestones Services
  getMilestones(): Milestone[] {
    return getStored<Milestone[]>('milestones', DEFAULT_MILESTONES).sort((a,b) => a.date.localeCompare(b.date));
  },

  saveMilestone(milestone: Milestone): Milestone {
    const milestones = getStored<Milestone[]>('milestones', DEFAULT_MILESTONES);
    const idx = milestones.findIndex(m => m.id === milestone.id);
    if (idx !== -1) {
      milestones[idx] = milestone;
    } else {
      milestone.id = uuid();
      milestones.push(milestone);
    }
    setStored('milestones', milestones);
    this.broadcast('TIMELINE_UPDATED', milestones, true);
    return milestone;
  },

  deleteMilestone(id: string) {
    const milestones = getStored<Milestone[]>('milestones', DEFAULT_MILESTONES).filter(m => m.id !== id);
    setStored('milestones', milestones);
    this.broadcast('TIMELINE_UPDATED', milestones, true);
  },

  // Memories/Gallery
  getMemories(): Memory[] {
    return getStored<Memory[]>('memories', DEFAULT_MEMORIES).sort((a,b) => b.date.localeCompare(a.date));
  },

  saveMemory(memory: Partial<Memory>): Memory {
    const memories = getStored<Memory[]>('memories', DEFAULT_MEMORIES);
    const result: Memory = {
      id: memory.id || uuid(),
      caption: memory.caption || '',
      photoUrl: memory.photoUrl,
      videoUrl: memory.videoUrl,
      album: memory.album || 'General',
      date: memory.date || new Date().toISOString().substring(0, 10),
      likes: memory.likes || [],
      favorite: memory.favorite || false,
      createdAt: memory.createdAt || Date.now()
    };

    const idx = memories.findIndex(m => m.id === result.id);
    if (idx !== -1) {
      memories[idx] = result;
    } else {
      memories.push(result);
      
      // Trigger notification for upload
      this.addNotification({
        title: 'New Memory Uploaded 📸',
        body: `${this.getActiveUser().displayName} uploaded a new memory to album "${result.album}"`,
        type: 'memory',
        meta: { memoryId: result.id }
      });
    }

    setStored('memories', memories);
    this.broadcast('GALLERY_UPDATED', memories, true);
    return result;
  },

  toggleMemoryLike(id: string, userUid: string) {
    const memories = getStored<Memory[]>('memories', DEFAULT_MEMORIES);
    const idx = memories.findIndex(m => m.id === id);
    if (idx !== -1) {
      const likes = memories[idx].likes;
      const lIdx = likes.indexOf(userUid);
      if (lIdx !== -1) {
        likes.splice(lIdx, 1);
      } else {
        likes.push(userUid);
      }
      memories[idx].likes = likes;
      setStored('memories', memories);
      this.broadcast('GALLERY_UPDATED', memories, true);
    }
  },

  toggleMemoryFavorite(id: string) {
    const memories = getStored<Memory[]>('memories', DEFAULT_MEMORIES);
    const idx = memories.findIndex(m => m.id === id);
    if (idx !== -1) {
      memories[idx].favorite = !memories[idx].favorite;
      setStored('memories', memories);
      this.broadcast('GALLERY_UPDATED', memories, true);
    }
  },

  deleteMemory(id: string) {
    const memories = getStored<Memory[]>('memories', DEFAULT_MEMORIES).filter(m => m.id !== id);
    setStored('memories', memories);
    this.broadcast('GALLERY_UPDATED', memories, true);
  },

  // Countdowns Services
  getCountdowns(): Countdown[] {
    return getStored<Countdown[]>('countdowns', DEFAULT_COUNTDOWNS);
  },

  saveCountdown(countdown: Countdown): Countdown {
    const countdowns = getStored<Countdown[]>('countdowns', DEFAULT_COUNTDOWNS);
    const idx = countdowns.findIndex(c => c.id === countdown.id);
    if (idx !== -1) {
      countdowns[idx] = countdown;
    } else {
      countdown.id = uuid();
      countdowns.push(countdown);
    }
    setStored('countdowns', countdowns);
    this.broadcast('COUNTDOWNS_UPDATED', countdowns, true);
    return countdown;
  },

  deleteCountdown(id: string) {
    const countdowns = getStored<Countdown[]>('countdowns', DEFAULT_COUNTDOWNS).filter(c => c.id !== id);
    setStored('countdowns', countdowns);
    this.broadcast('COUNTDOWNS_UPDATED', countdowns, true);
  },

  // Calendar Services
  getEvents(): CalendarEvent[] {
    return getStored<CalendarEvent[]>('events', DEFAULT_EVENTS);
  },

  saveEvent(event: CalendarEvent): CalendarEvent {
    const events = getStored<CalendarEvent[]>('events', DEFAULT_EVENTS);
    const idx = events.findIndex(e => e.id === event.id);
    if (idx !== -1) {
      events[idx] = event;
    } else {
      event.id = uuid();
      events.push(event);

      this.addNotification({
        title: 'Calendar Event Added 📅',
        body: `${this.getActiveUser().displayName} added event "${event.title}" to your shared calendar`,
        type: 'calendar',
        meta: { eventId: event.id }
      });
    }
    setStored('events', events);
    this.broadcast('CALENDAR_UPDATED', events, true);
    return event;
  },

  deleteEvent(id: string) {
    const events = getStored<CalendarEvent[]>('events', DEFAULT_EVENTS).filter(e => e.id !== id);
    setStored('events', events);
    this.broadcast('CALENDAR_UPDATED', events, true);
  },

  // Mood Tracker Services
  getMoods(): MoodLog[] {
    return getStored<MoodLog[]>('moods', DEFAULT_MOODS);
  },

  saveMood(mood: string, note: string): MoodLog {
    const moods = getStored<MoodLog[]>('moods', DEFAULT_MOODS);
    const date = new Date().toISOString().substring(0, 10);
    
    // Check if already posted mood today, update it. Otherwise create new.
    const idx = moods.findIndex(m => m.userUid === activeUserUid && m.date === date);
    
    const result: MoodLog = {
      id: idx !== -1 ? moods[idx].id : uuid(),
      userUid: activeUserUid,
      mood,
      note,
      date,
      timestamp: Date.now()
    };

    if (idx !== -1) {
      moods[idx] = result;
    } else {
      moods.push(result);
    }

    setStored('moods', moods);
    this.broadcast('MOOD_UPDATED', moods, true);

    this.addNotification({
      title: 'Mood Checked-In 🎭',
      body: `${this.getActiveUser().displayName} updated their mood to: ${mood}`,
      type: 'mood',
      meta: { mood }
    });

    return result;
  },

  // Thinking of you & Hug
  sendThinkingOfYou() {
    this.addNotification({
      title: 'Thinking Of You ❤️',
      body: `${this.getActiveUser().displayName} is thinking of you!`,
      type: 'thinking'
    });
    this.broadcast('INTERACTION', { type: 'thinking', from: activeUserUid });
  },

  sendVirtualHug() {
    this.addNotification({
      title: 'Virtual Hug Received 🤗',
      body: `${this.getActiveUser().displayName} sent you a warm virtual hug!`,
      type: 'hug'
    });
    this.broadcast('INTERACTION', { type: 'hug', from: activeUserUid });
  },

  // Daily Question Services
  getDailyQuestions(): DailyQuestion[] {
    return getStored<DailyQuestion[]>('daily_questions', DEFAULT_DAILY_QUESTIONS);
  },

  answerDailyQuestion(dateStr: string, answer: string): DailyQuestion {
    const questions = getStored<DailyQuestion[]>('daily_questions', DEFAULT_DAILY_QUESTIONS);
    let q = questions.find(q => q.id === dateStr);
    
    if (!q) {
      // Create it if it doesn't exist
      q = {
        id: dateStr,
        question: 'What is something you really appreciate about your partner today?',
        answers: {},
        answeredAt: {}
      };
      questions.push(q);
    }

    q.answers[activeUserUid] = answer;
    q.answeredAt[activeUserUid] = Date.now();

    setStored('daily_questions', questions);
    this.broadcast('DAILY_QUESTION_UPDATED', questions, true);
    return q;
  },

  // Playlist
  getPlaylist(): SongItem[] {
    return getStored<SongItem[]>('playlist', DEFAULT_PLAYLIST);
  },

  savePlaylistSong(song: Partial<SongItem>): SongItem {
    const playlist = getStored<SongItem[]>('playlist', DEFAULT_PLAYLIST);
    const result: SongItem = {
      id: song.id || uuid(),
      title: song.title || 'Untitled',
      artist: song.artist || 'Unknown Artist',
      album: song.album,
      url: song.url,
      category: song.category || 'other',
      addedBy: activeUserUid,
      createdAt: Date.now()
    };
    playlist.push(result);
    setStored('playlist', playlist);
    this.broadcast('MUSIC_UPDATED', playlist, true);
    return result;
  },

  deletePlaylistSong(id: string) {
    const playlist = getStored<SongItem[]>('playlist', DEFAULT_PLAYLIST).filter(s => s.id !== id);
    setStored('playlist', playlist);
    this.broadcast('MUSIC_UPDATED', playlist, true);
  },

  // Bucket List
  getBucketList(): BucketListItem[] {
    return getStored<BucketListItem[]>('bucketlist', DEFAULT_BUCKET_LIST);
  },

  saveBucketListItem(item: BucketListItem): BucketListItem {
    const list = getStored<BucketListItem[]>('bucketlist', DEFAULT_BUCKET_LIST);
    const idx = list.findIndex(l => l.id === item.id);
    if (idx !== -1) {
      list[idx] = item;
    } else {
      item.id = uuid();
      list.push(item);
    }
    setStored('bucketlist', list);
    this.broadcast('BUCKET_LIST_UPDATED', list, true);
    return item;
  },

  toggleBucketListItem(id: string) {
    const list = getStored<BucketListItem[]>('bucketlist', DEFAULT_BUCKET_LIST);
    const idx = list.findIndex(l => l.id === id);
    if (idx !== -1) {
      list[idx].completed = !list[idx].completed;
      list[idx].completedAt = list[idx].completed ? Date.now() : undefined;
      setStored('bucketlist', list);
      this.broadcast('BUCKET_LIST_UPDATED', list, true);
    }
  },

  deleteBucketListItem(id: string) {
    const list = getStored<BucketListItem[]>('bucketlist', DEFAULT_BUCKET_LIST).filter(l => l.id !== id);
    setStored('bucketlist', list);
    this.broadcast('BUCKET_LIST_UPDATED', list, true);
  },

  // Watchlist
  getWatchlist(): WatchlistItem[] {
    return getStored<WatchlistItem[]>('watchlist', DEFAULT_MOVIES);
  },

  saveWatchlistItem(item: WatchlistItem): WatchlistItem {
    const list = getStored<WatchlistItem[]>('watchlist', DEFAULT_MOVIES);
    const idx = list.findIndex(l => l.id === item.id);
    if (idx !== -1) {
      list[idx] = item;
    } else {
      item.id = uuid();
      item.addedBy = activeUserUid;
      list.push(item);
    }
    setStored('watchlist', list);
    this.broadcast('MOVIES_UPDATED', list, true);
    return item;
  },

  toggleWatchlistItemStatus(id: string) {
    const list = getStored<WatchlistItem[]>('watchlist', DEFAULT_MOVIES);
    const idx = list.findIndex(l => l.id === id);
    if (idx !== -1) {
      list[idx].status = list[idx].status === 'watchlist' ? 'completed' : 'watchlist';
      setStored('watchlist', list);
      this.broadcast('MOVIES_UPDATED', list, true);
    }
  },

  deleteWatchlistItem(id: string) {
    const list = getStored<WatchlistItem[]>('watchlist', DEFAULT_MOVIES).filter(l => l.id !== id);
    setStored('watchlist', list);
    this.broadcast('MOVIES_UPDATED', list, true);
  },

  // Focus Sync Services
  getFocusSession(): FocusSession {
    return getStored<FocusSession>('focus_session', DEFAULT_FOCUS);
  },

  updateFocusSession(session: Partial<FocusSession>): FocusSession {
    const current = this.getFocusSession();
    const updated = { ...current, ...session };
    setStored('focus_session', updated);
    this.broadcast('FOCUS_UPDATED', updated, true);
    return updated;
  },

  // Notification Center
  getNotifications(): AppNotification[] {
    return getStored<AppNotification[]>('notifications', DEFAULT_NOTIFICATIONS).sort((a,b) => b.timestamp - a.timestamp);
  },

  addNotification(notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) {
    const notifications = getStored<AppNotification[]>('notifications', DEFAULT_NOTIFICATIONS);
    const notif: AppNotification = {
      ...notification,
      id: uuid(),
      timestamp: Date.now(),
      read: false
    };
    notifications.push(notif);
    setStored('notifications', notifications);
    // Sync specifically to partner if triggered locally
    this.broadcast('NOTIFICATION_RECEIVED', notif, true);
  },

  markAllNotificationsRead() {
    const notifications = getStored<AppNotification[]>('notifications', DEFAULT_NOTIFICATIONS).map(n => ({ ...n, read: true }));
    setStored('notifications', notifications);
    this.broadcast('NOTIFICATION_RECEIVED', notifications, true);
  },

  // Games state syncing
  getGamesState(): GameState {
    return getStored<GameState>('games_state', DEFAULT_GAMES);
  },

  saveGamesState(state: Partial<GameState>): GameState {
    const current = this.getGamesState();
    const updated = { ...current, ...state };
    setStored('games_state', updated);
    this.broadcast('GAMES_UPDATED', updated, true);
    return updated;
  },

  saveRPSMove(gameId: string, playerUid: string, move: 'rock' | 'paper' | 'scissors') {
    const state = this.getGamesState();
    if (!state.rps) state.rps = {};
    
    if (!state.rps[gameId]) {
      state.rps[gameId] = {
        id: gameId,
        player1: 'user-a',
        player2: 'user-b',
        player1Name: 'Alex',
        player2Name: 'Taylor',
        status: 'waiting',
        round: 1
      };
    }

    const game = state.rps[gameId];
    if (playerUid === 'user-a') {
      game.move1 = move;
    } else {
      game.move2 = move;
    }

    if (game.move1 && game.move2) {
      game.status = 'completed';
      // Calculate winner
      const m1 = game.move1;
      const m2 = game.move2;
      if (m1 === m2) {
        game.winner = 'draw';
      } else if (
        (m1 === 'rock' && m2 === 'scissors') ||
        (m1 === 'paper' && m2 === 'rock') ||
        (m1 === 'scissors' && m2 === 'paper')
      ) {
        game.winner = 'user-a';
      } else {
        game.winner = 'user-b';
      }

      this.addNotification({
        title: 'Mini Game Complete! 🎮',
        body: `Rock Paper Scissors round ended! Winner: ${game.winner === 'draw' ? 'Draw!' : (game.winner === activeUserUid ? 'You!' : 'Partner!')}`,
        type: 'game'
      });
    }

    this.saveGamesState(state);
  },

  resetRPSGame(gameId: string) {
    const state = this.getGamesState();
    if (state.rps && state.rps[gameId]) {
      delete state.rps[gameId];
    }
    this.saveGamesState(state);
  }
};

// Wire up BroadcastChannel messaging
if (syncChannel) {
  syncChannel.onmessage = (event) => {
    const { type, data, sender } = event.data;
    // Don't re-digest loops, but handle incoming data
    if (sender !== activeUserUid) {
      console.log(`[SYNC] Received update from partner (${sender}):`, type);
      
      // Merge updates in LocalStorage to mirror cloud database
      switch (type) {
        case 'USER_UPDATED':
          setStored(`user_${data.uid}`, { ...getStored(`user_${data.uid}`, {}), ...data.profile });
          break;
        case 'NOTES_UPDATED':
          setStored('notes', data);
          break;
        case 'LETTERS_UPDATED':
          setStored('letters', data);
          break;
        case 'TIMELINE_UPDATED':
          setStored('milestones', data);
          break;
        case 'GALLERY_UPDATED':
          setStored('memories', data);
          break;
        case 'COUNTDOWNS_UPDATED':
          setStored('countdowns', data);
          break;
        case 'CALENDAR_UPDATED':
          setStored('events', data);
          break;
        case 'MOOD_UPDATED':
          setStored('moods', data);
          break;
        case 'DAILY_QUESTION_UPDATED':
          setStored('daily_questions', data);
          break;
        case 'MUSIC_UPDATED':
          setStored('playlist', data);
          break;
        case 'BUCKET_LIST_UPDATED':
          setStored('bucketlist', data);
          break;
        case 'MOVIES_UPDATED':
          setStored('watchlist', data);
          break;
        case 'FOCUS_UPDATED':
          setStored('focus_session', data);
          break;
        case 'NOTIFICATION_RECEIVED':
          // For notification objects or lists
          if (Array.isArray(data)) {
            setStored('notifications', data);
          } else {
            const notifications = getStored<AppNotification[]>('notifications', DEFAULT_NOTIFICATIONS);
            notifications.push(data);
            setStored('notifications', notifications);
          }
          break;
        case 'GAMES_UPDATED':
          setStored('games_state', data);
          break;
        case 'INTERACTION':
          // Trigger local visual cues/confetti/toast in UI subscribers
          break;
      }
      
      // Notify all react components subscribed to live updates
      subscribers.forEach(cb => cb(type, data));
    }
  };
}

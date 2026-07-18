export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  location?: string;
  timezone?: string;
  languages?: string[];
  favorites?: {
    food?: string;
    movie?: string;
    song?: string;
    place?: string;
  };
  inviteCode?: string;
  partnerUid?: string;
  partnerName?: string;
  partnerPhotoURL?: string;
  spaceId?: string;
  streak?: number;
  lastActive?: number;
}

export interface RelationshipSpace {
  id: string; // spaceId
  partner1: string; // uid
  partner2: string; // uid
  anniversaryDate: string; // YYYY-MM-DD
  createdAt: number;
  streakCount: number;
  lastStreakUpdate?: string; // YYYY-MM-DD
}

export interface Note {
  id: string;
  title: string;
  content: string;
  folder: string;
  pinned: boolean;
  archived: boolean;
  color: string;
  updatedAt: number;
  updatedBy: string;
}

export interface LoveLetter {
  id: string;
  title: string;
  content: string;
  theme: 'parchment' | 'velvet' | 'stars' | 'rose';
  status: 'draft' | 'sent' | 'scheduled';
  sendAt?: number;
  createdAt: number;
  from: string;
  to: string;
  isRead: boolean;
  favorite: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  category: 'date' | 'call' | 'anniversary' | 'trip' | 'birthday' | 'custom';
  photoUrl?: string;
}

export interface Memory {
  id: string;
  caption: string;
  photoUrl?: string;
  videoUrl?: string;
  album: string;
  date: string; // YYYY-MM-DD
  likes: string[]; // uids
  favorite: boolean;
  createdAt: number;
}

export interface Countdown {
  id: string;
  title: string;
  targetDate: string; // YYYY-MM-DDTHH:mm
  category: 'meeting' | 'anniversary' | 'birthday' | 'vacation' | 'custom';
  color: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: string; // YYYY-MM-DDTHH:mm
  end: string; // YYYY-MM-DDTHH:mm
  category: 'date' | 'call' | 'anniversary' | 'trip' | 'movie' | 'birthday' | 'other';
  color: string;
  remindMe: boolean;
}

export interface MoodLog {
  id: string;
  userUid: string;
  mood: string; // emoji or code
  note: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
}

export interface DailyQuestion {
  id: string; // YYYY-MM-DD
  question: string;
  answers: {
    [uid: string]: string; // answer text
  };
  answeredAt: {
    [uid: string]: number; // timestamp
  };
}

export interface SongItem {
  id: string;
  title: string;
  artist: string;
  album?: string;
  url?: string;
  category?: 'chill' | 'romantic' | 'dance' | 'sad' | 'other';
  addedBy: string;
  createdAt: number;
}

export interface BucketListItem {
  id: string;
  title: string;
  description?: string;
  category: 'places' | 'goals' | 'experiences' | 'other';
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  completedAt?: number;
}

export interface WatchlistItem {
  id: string;
  title: string;
  type: 'movie' | 'series' | 'anime';
  watchTogether: boolean;
  rating: number; // 0-5 stars
  review?: string;
  status: 'watchlist' | 'completed';
  addedBy: string;
}

export interface FocusSession {
  spaceId: string;
  isActive: boolean;
  startTime: number;
  duration: number; // in seconds
  mode: 'focus' | 'break';
  pausedAt?: number;
  pausedTime?: number;
  startedBy: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'letter' | 'memory' | 'mood' | 'thinking' | 'hug' | 'calendar' | 'countdown' | 'game';
  timestamp: number;
  read: boolean;
  meta?: any;
}

export interface GameState {
  rps?: {
    [gameId: string]: {
      id: string;
      player1: string; // uid
      player2: string; // uid
      player1Name: string;
      player2Name: string;
      move1?: 'rock' | 'paper' | 'scissors';
      move2?: 'rock' | 'paper' | 'scissors';
      status: 'waiting' | 'ready' | 'completed';
      winner?: string; // uid or 'draw'
      round: number;
    }
  };
  quizzes?: {
    [quizId: string]: {
      id: string;
      title: string;
      type: 'love' | 'memory';
      questions: {
        question: string;
        options: string[];
        correctAnswerIdx?: number;
      }[];
      player1Answers: number[]; // indices
      player2Answers: number[]; // indices
      completed: boolean;
    }
  };
}

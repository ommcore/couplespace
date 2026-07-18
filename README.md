# 💖 Couple Space

Couple Space is a premium, production-ready web application designed specifically for long-distance couples to create memories, stay synchronized in real-time, collaborate on plans, play mini-games, and share life's little moments. 

Built with **React 19**, **Vite**, **TypeScript**, **Tailwind CSS v4**, and **Framer Motion**, it delivers a high-fidelity glassmorphic dark UI reminiscent of premium SaaS tools like Linear, Notion, and Discord.

---

## ✨ Features

Couple Space comes packed with 16 core features and several bonuses:

### 🌟 Core Features
1. **Interactive Dashboard**: Greeting, live local/partner time & weather widget (New York vs. London comparison), active countdown, and quick interactions dashboard.
2. **Real-time Shared Notes**: Folders, tags, pins, markdown editing support, auto-saving (debounced), and live partner typing indicators.
3. **Love Letters Desk**: Write, draft, schedule letters to unlock later, choose parchment/velvet/stars/rose themes, and read letters via a 3D folding envelope slide open animation.
4. **Memory Gallery**: Collapsible masonry photo collage showing favorited and dated memories. Includes client-side Base64 image upload encoding and album tags.
5. **Vertical Timeline**: Beautiful visual milestones history (dates, video calls, trips, anniversaries) with scrolling progress connectors.
6. **Countdowns Clock**: SVG circular progress counters displaying remaining days, hours, minutes, and seconds until vacations or next flights.
7. **Shared Calendar**: Month/week matrix view with categorized event dots, upcoming events checklists, and partner reminders.
8. **Mood Tracker**: Emoji check-ins, descriptive logs, and weekly/monthly mood trends visualized with Recharts graphs.
9. **Interactions Panel**: Pulsing heart button (bursts full-screen confetti on your partner's tab) and virtual hug (triggers Vibration API heartbeats).
10. **Daily Prompts**: Answer daily check-in questions together. Answers remain hidden until both partners respond.
11. **Music Playlist**: Spotify playlist embeds, shared tracks board by category, and an animated audio visualizer.
12. **Bucket List Checklist**: Priority-colored lists with progress meters calculating the percent of goals complete.
13. **Movie Watchlist**: Categorize movies, series, or anime, check "watch together", rate with stars, and log completed reviews.
14. **Focus Space (Pomodoro)**: Sync Pomodoro work sessions with your partner. Play integrated ambient loops (lo-fi, rain, night cafe) directly in-app.
15. **Mini Games Arcade**: Play multiplayer Rock-Paper-Scissors (RPS), Would You Rather cards, Truth or Dare, coin flips, and date generators.
16. **Achievements**: Streak trackers, video caller trophies, and relationship milestones checklist.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, React Router, React Hook Form, Zod.
- **Backend / Fallback**: Firebase (Auth, Firestore, Cloud Storage, Hosting).
- **Hybrid Real-Time Syncing Layer**: To support instant local evaluation without requiring immediate backend setups, the app implements a `BroadcastChannel` router. Opening two browser tabs allows two separate users to interact side-by-side in real-time with sub-millisecond local latency.

---

## 🚀 Quick Start & Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

### 3. Open Side-by-Side Windows
To test the real-time syncing:
- Open a regular browser tab at `http://localhost:5173`. Click **Watch Demo** to log in as **Alex (New York)**.
- Open an Incognito/Private window at the same address. Click **Sign In**, and log in with email `taylor@couplespace.app` and password `password` to act as **Taylor (London)**.
- Send virtual hugs, type notes, or play Rock-Paper-Scissors to see instant, tab-to-tab sync.

---

## 🎨 Design System

- **Background**: Primary Deep Dark `#0B0F19`, Secondary `#121826`
- **Gradients**: Indigo `#6366F1` to Blue `#3B82F6` to Cyan `#06B6D4`
- **Glassmorphism**: 12px blur, 24px borders, subtle white border highlights.
- **Typography**: Outfit (Headings) & Inter (Body) loaded via Google Fonts.

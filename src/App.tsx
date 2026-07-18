import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { GlowBg } from './components/GlowBg';
import { Sidebar } from './components/Sidebar';

// Pages
import { LandingPage } from './features/landing/LandingPage';
import { AuthPage } from './features/auth/AuthPage';
import { Onboarding } from './features/auth/Onboarding';
import { Dashboard } from './features/dashboard/Dashboard';
import { NotesPage } from './features/notes/NotesPage';
import { LettersPage } from './features/letters/LettersPage';
import { TimelinePage } from './features/timeline/TimelinePage';
import { GalleryPage } from './features/gallery/GalleryPage';
import { CountdownsPage } from './features/countdowns/CountdownsPage';
import { CalendarPage } from './features/calendar/CalendarPage';
import { MoodPage } from './features/mood/MoodPage';
import { InteractionsPage } from './features/interactions/InteractionsPage';
import { MusicPage } from './features/music/MusicPage';
import { BucketListPage } from './features/bucketlist/BucketListPage';
import { MoviesPage } from './features/movies/MoviesPage';
import { ProfileSettingsPage } from './features/profile/ProfileSettingsPage';
import { FocusPage } from './features/focus/FocusPage';
import { GamesPage } from './features/games/GamesPage';

// Private Route Protection Wrapper
const PrivateRoute: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen text-white flex flex-col items-center justify-center bg-background-primary relative">
        <GlowBg />
        <div className="w-12 h-12 rounded-full border-4 border-accent-indigo border-t-transparent animate-spin mb-4" />
        <p className="text-sm text-gray-400 font-semibold tracking-wider animate-pulse">
          Opening Your Space...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // If user is logged in but hasn't finished connecting space (invite code matching), redirect to onboarding
  if (!user.spaceId && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="flex min-h-screen bg-background-primary relative">
      <Sidebar />
      <main className="flex-1 w-full relative z-10 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
};

// Public Route Guard (Redirects to dashboard if already logged in)
const PublicRoute: React.FC = () => {
  const { user } = useAuth();
  
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <Outlet />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Background glow effects */}
        <GlowBg />
        
        {/* Toaster notifications container */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgba(18, 24, 38, 0.85)',
              color: '#FFF',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              backdropFilter: 'blur(12px)',
              fontSize: '13px',
              fontWeight: 500
            },
          }}
        />

        <Routes>
          {/* Public Routes */}
          <Route element={<PublicRoute />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
          </Route>

          {/* Onboarding connect route */}
          <Route path="/onboarding" element={
            <div className="min-h-screen bg-background-primary relative">
              <Onboarding />
            </div>
          } />

          {/* Protected Routes */}
          <Route element={<PrivateRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/letters" element={<LettersPage />} />
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/countdowns" element={<CountdownsPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/mood" element={<MoodPage />} />
            <Route path="/interactions" element={<InteractionsPage />} />
            <Route path="/focus" element={<FocusPage />} />
            <Route path="/games" element={<GamesPage />} />
            <Route path="/music" element={<MusicPage />} />
            <Route path="/bucketlist" element={<BucketListPage />} />
            <Route path="/movies" element={<MoviesPage />} />
            <Route path="/profile" element={<ProfileSettingsPage />} />
          </Route>

          {/* Catch All Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

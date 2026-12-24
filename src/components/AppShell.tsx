import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useOutletContext } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Check,
  ChevronRight,
  Flame,
  Home,
  BookMarked,
  Layers,
  Moon,
  Settings,
  Sun,
  Timer,
  Video,
  Zap,
} from 'lucide-react';
import { dayKey } from '../lib/date';
import { useTheme } from '../lib/theme';
import { isSupabaseConfigured } from '../lib/supabase';
import { overallStats } from '../lib/stats';
import { useApp } from '../store/AppStore';
import { DailyQuizModal } from './DailyQuizModal';
import { InstallButton, InstallPrompt } from './InstallButton';
import { ProfileModal } from './ProfileModal';
import { Avatar } from './ui';

export interface ShellContext {
  openQuiz: () => void;
  openProfile: () => void;
}

const NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/aoc', label: 'AOC Hub', icon: Video },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
  { to: '/exam', label: 'Mock Exam', icon: Timer },
  { to: '/guidelines', label: 'Guidelines & Syllabus', icon: BookMarked },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
];

export function AppShell() {
  const { state, updateTheme } = useApp();
  const location = useLocation();
  const [quizOpen, setQuizOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme(state.profile?.theme ?? null, updateTheme);
  const darkMode = theme === 'dark';
  const themeLabel = darkMode ? 'Switch to light mode' : 'Switch to dark mode';

  const profile = state.profile;
  const stats = useMemo(() => overallStats(state), [state]);
  const quizDoneToday = state.quizAttempts.some((attempt) => attempt.date === dayKey());

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (!profile) return null;

  const shellContext: ShellContext = useMemo(
    () => ({
      openQuiz: () => setQuizOpen(true),
      openProfile: () => setProfileOpen(true),
    }),
    [],
  );

  const syncText = !isSupabaseConfigured
    ? 'Database not set up'
    : state.sync.state === 'synced'
      ? 'Synced'
      : state.sync.state === 'syncing'
        ? 'Saving…'
        : 'Save failed';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand" aria-label="MyExamPrep home">
          <img src="/favicon.svg" alt="" className="brand-logo" width={42} height={42} />
          <span className="brand-text">
            <span className="brand-name">MyExamPrep</span>
            <span className="brand-tag">JAMB prep, but fun.</span>
          </span>
        </Link>

        <nav className="side-nav" aria-label="Main navigation">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <item.icon size={21} strokeWidth={2.4} />
              <span>{item.label}</span>
              {item.to === '/exam' ? <span className="nav-badge">180 Qs</span> : null}
              {item.to === '/learn' && stats.streak > 0 ? (
                <span className="nav-badge nav-badge-streak">
                  <Flame size={12} /> {stats.streak}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="side-spacer" />

        <button type="button" className="side-quiz" onClick={() => setQuizOpen(true)}>
          <span className="side-quiz-icon">
            <Zap size={21} fill="currentColor" />
          </span>
          <span className="side-quiz-text">
            <strong>Daily Spark</strong>
            <small>{quizDoneToday ? 'Done today · play again' : '10 quick questions'}</small>
          </span>
          {quizDoneToday ? (
            <span className="side-quiz-done" aria-label="Completed today">
              <Check size={15} strokeWidth={3} />
            </span>
          ) : (
            <ChevronRight size={19} />
          )}
        </button>

        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={themeLabel}>
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
        </button>

        <InstallButton full />

        <div className="side-profile">
          <Avatar id={profile.avatar} size={44} />
          <div className="side-profile-text">
            <strong>@{profile.username}</strong>
            <small>
              <span className={`sync-dot sync-${state.sync.state}`} />
              {syncText}
            </small>
          </div>
          <button type="button" className="icon-btn" aria-label="Edit profile" onClick={() => setProfileOpen(true)}>
            <Settings size={18} />
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="mobile-topbar">
          <Link to="/" className="mobile-brand" aria-label="MyExamPrep home">
            <img src="/favicon.svg" alt="" width={32} height={32} />
            <span>MyExamPrep</span>
          </Link>
          <div className="mobile-actions">
            <Link to="/progress" className="mobile-streak" aria-label={`${stats.streak} day streak`}>
              <Flame size={17} fill="#ff8a4c" /> {stats.streak}
            </Link>
            <button type="button" className="icon-btn mobile-theme-btn" onClick={toggleTheme} aria-label={themeLabel}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <InstallButton compact />
            <button type="button" className="avatar-btn" onClick={() => setProfileOpen(true)} aria-label="Edit profile">
              <Avatar id={profile.avatar} size={38} />
            </button>
          </div>
        </header>

        <main className="page-content">
          <Outlet context={shellContext} />
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
          >
            <item.icon size={21} strokeWidth={2.4} />
            <span>
              {item.label === 'Mock Exam'
                ? 'Exam'
                : item.label === 'AOC Hub'
                  ? 'AOC'
                  : item.label === 'Guidelines & Syllabus'
                  ? 'Syllabus'
                  : item.label === 'Flashcards'
                    ? 'Cards'
                    : item.label}
            </span>
          </NavLink>
        ))}
      </nav>

      <DailyQuizModal open={quizOpen} onClose={() => setQuizOpen(false)} />
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      <InstallPrompt />
    </div>
  );
}

export function useShell(): ShellContext {
  return useOutletContext<ShellContext>();
}

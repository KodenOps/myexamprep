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
  MoreHorizontal,
  Settings,
  Swords,
  X,
  ShieldCheck,
  Sun,
  Timer,
  Video,
  Zap,
} from 'lucide-react';
import { dayKey } from '../lib/date';
import { useTheme } from '../lib/theme';
import { isSupabaseConfigured } from '../lib/supabase';
import { overallStats } from '../lib/stats';
import { iconBtn } from '../lib/ui';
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
  { to: '/duel', label: 'Duel Arena', icon: Swords },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
  { to: '/exam', label: 'Mock Exam', icon: Timer },
  { to: '/guidelines', label: 'Guidelines & Syllabus', icon: BookMarked },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
];

const navBase =
  'flex min-h-[46px] items-center gap-3 rounded-[15px] border-2 px-3 py-2 font-display text-[1.02rem] font-medium transition-colors duration-150';
const navIdle = `${navBase} border-transparent text-ink-soft hover:bg-surface-muted hover:text-ink`;
const navActive = `${navBase} border-ink bg-purple-soft font-semibold text-ink shadow-hard-sm`;

const mobileBase =
  'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-0.5 py-1.5 text-[0.55rem] font-bold leading-tight whitespace-nowrap transition-colors min-[360px]:text-[0.6rem] sm:px-1 sm:text-[0.64rem]';
const mobileIdle = `${mobileBase} text-ink-soft hover:bg-surface-muted hover:text-ink`;
const mobileActive = `${mobileBase} bg-primary-soft font-extrabold text-ink`;

const MOBILE_PRIMARY = ['/', '/learn', '/duel', '/flashcards', '/exam'];

const MOBILE_LABELS: Record<string, string> = {
  '/': 'Home',
  '/learn': 'Learn',
  '/duel': 'Duel',
  '/aoc': 'AOC',
  '/flashcards': 'Cards',
  '/exam': 'Exam',
  '/guidelines': 'Syllabus',
  '/progress': 'Progress',
  '/admin': 'Admin',
};

function pageLabel(pathname: string): string {
  if (pathname === '/') return 'Home';
  if (pathname === '/learn') return 'Learn';
  if (pathname === '/aoc') return 'AOC Hub';
  if (pathname === '/duel') return 'Duel arena';
  if (pathname === '/flashcards') return 'Flashcards';
  if (pathname === '/exam') return 'Exam lobby';
  if (pathname.startsWith('/exam/results/')) return 'Exam result';
  if (pathname === '/guidelines') return 'Guidelines & Syllabus';
  if (pathname === '/progress') return 'Progress';
  if (pathname === '/read-recommended') return 'Recommended novel';
  if (pathname === '/admin') return 'Admin panel';
  return 'App page';
}

export function AppShell() {
  const { state, updateTheme, trackEvent } = useApp();
  const location = useLocation();
  const [quizOpen, setQuizOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { theme, toggleTheme } = useTheme(state.profile?.theme ?? null, updateTheme);
  const darkMode = theme === 'dark';
  const themeLabel = darkMode ? 'Switch to light mode' : 'Switch to dark mode';

  const profile = state.profile;
  const stats = useMemo(() => overallStats(state), [state]);
  const quizDoneToday = state.quizAttempts.some((attempt) => attempt.date === dayKey());

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!state.profile) return;
    void trackEvent('page_view', `Visited ${pageLabel(location.pathname)}`, {
      path: `${location.pathname}${location.search}`,
    });
  }, [location.pathname, location.search, state.profile?.username, trackEvent]);

  const shellContext: ShellContext = useMemo(
    () => ({
      openQuiz: () => setQuizOpen(true),
      openProfile: () => setProfileOpen(true),
    }),
    [],
  );

  if (!profile) return null;

  const navItems = profile.role === 'admin'
    ? [...NAV, { to: '/admin', label: 'Admin', icon: ShieldCheck }]
    : NAV;

  const mobilePrimary = navItems.filter((item) => MOBILE_PRIMARY.includes(item.to));
  const mobileExtra = navItems.filter((item) => !MOBILE_PRIMARY.includes(item.to));
  const extraActive = mobileExtra.some((item) =>
    item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to),
  );

  const syncText = !isSupabaseConfigured
    ? 'Database not set up'
    : state.sync.state === 'synced'
      ? 'Synced'
      : state.sync.state === 'syncing'
        ? 'Saving…'
        : 'Save failed';

  return (
    <div className="grid min-h-screen lg:grid-cols-[268px_minmax(0,1fr)]">
      <aside className="hidden border-r-2 border-ink bg-gradient-to-b from-paper to-paper-deep px-4 pt-[22px] pb-[18px] lg:sticky lg:top-0 lg:z-30 lg:flex lg:h-screen lg:flex-col lg:gap-4 lg:overflow-y-auto">
        <Link to="/" className="flex items-center gap-2.5 px-1.5 py-0.5" aria-label="MyExamPrep home">
          <img
            src="/favicon.svg"
            alt=""
            className="size-[42px] shrink-0 rounded-[13px] border-2 border-ink shadow-hard-sm"
            width={42}
            height={42}
          />
          <span className="flex min-w-0 flex-col">
            <span className="font-display text-[1.32rem] font-bold leading-[1.05] tracking-[-0.02em] text-ink">MyExamPrep</span>
            <span className="mt-0.5 text-[0.72rem] font-extrabold text-ink-soft">JAMB prep, but fun.</span>
          </span>
        </Link>

        <nav className="mt-1.5 flex flex-col gap-1.5" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => (isActive ? navActive : navIdle)}
            >
              <item.icon size={21} strokeWidth={2.4} className="shrink-0" />
              <span>{item.label}</span>
              {item.to === '/exam' ? (
                <span className="ml-auto inline-flex items-center rounded-full border-[1.5px] border-ink bg-lime px-1.5 py-0.5 font-display text-[0.67rem] font-semibold leading-tight whitespace-nowrap text-on-accent">
                  180 Qs
                </span>
              ) : null}
              {item.to === '/learn' && stats.streak > 0 ? (
                <span className="ml-auto inline-flex items-center gap-0.5 rounded-full border-[1.5px] border-ink bg-pink-soft px-1.5 py-0.5 font-display text-[0.67rem] font-semibold leading-tight whitespace-nowrap text-ink">
                  <Flame size={12} /> {stats.streak}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="min-h-2 flex-1" />

        <button
          type="button"
          className="flex w-full items-center gap-2.5 rounded-[18px] border-2 border-ink bg-yellow-soft px-3 py-2.5 text-left shadow-hard transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:rotate-[-0.5deg] hover:shadow-hard-lg active:translate-y-0.5"
          onClick={() => setQuizOpen(true)}
        >
          <span className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-paper text-warning">
            <Zap size={21} fill="currentColor" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <strong className="font-display text-base font-semibold leading-tight text-ink">Daily Spark</strong>
            <small className="mt-0.5 text-[0.7rem] font-extrabold leading-tight text-ink-soft">
              {quizDoneToday ? 'Done today · play again' : '10 quick questions'}
            </small>
          </span>
          {quizDoneToday ? (
            <span
              className="inline-flex size-[26px] shrink-0 items-center justify-center rounded-full border-2 border-ink bg-lime text-on-accent"
              aria-label="Completed today"
            >
              <Check size={15} strokeWidth={3} />
            </span>
          ) : (
            <ChevronRight size={19} className="shrink-0 text-ink" />
          )}
        </button>

        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-[14px] border-2 border-ink bg-surface-soft px-3 py-2.5 font-display text-[0.92rem] font-semibold text-ink shadow-hard-sm transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-hard active:translate-y-px"
          onClick={toggleTheme}
          aria-label={themeLabel}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
        </button>

        <InstallButton full />

        <div className="flex items-center gap-2.5 rounded-[18px] border-2 border-ink bg-paper px-2.5 py-2.5 shadow-hard-sm">
          <Avatar id={profile.avatar} size={44} />
          <div className="flex min-w-0 flex-1 flex-col">
            <strong className="truncate font-display text-[0.93rem] font-semibold text-ink">@{profile.username}</strong>
            <small className="flex items-center gap-1.5 text-[0.68rem] font-extrabold whitespace-nowrap text-ink-soft">
              <span
                className={`size-2 shrink-0 rounded-full border-[1.5px] border-ink ${
                  !isSupabaseConfigured
                    ? 'bg-line'
                    : state.sync.state === 'synced'
                      ? 'bg-success'
                      : state.sync.state === 'syncing'
                        ? 'bg-yellow'
                        : 'bg-danger'
                }`}
              />
              {syncText}
            </small>
          </div>
          <button
            type="button"
            className={`${iconBtn} size-[34px] rounded-[11px] shadow-[0_2px_0_var(--c-shadow)]`}
            aria-label="Edit profile"
            onClick={() => setProfileOpen(true)}
          >
            <Settings size={18} />
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b-2 border-ink bg-mobile-bar px-4 py-2.5 backdrop-blur lg:hidden">
          <Link to="/" className="flex items-center gap-2" aria-label="MyExamPrep home">
            <img src="/favicon.svg" alt="" width={32} height={32} className="size-8 rounded-[11px] border-2 border-ink" />
            <span className="hidden font-display text-lg font-bold text-ink sm:inline">MyExamPrep</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/progress"
              className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-sm font-extrabold text-ink"
              aria-label={`${stats.streak} day streak`}
            >
              <Flame size={17} fill="#ff8a4c" /> {stats.streak}
            </Link>
            <button
              type="button"
              className={`${iconBtn} size-[38px] rounded-xl shadow-[0_2px_0_var(--c-shadow)]`}
              onClick={toggleTheme}
              aria-label={themeLabel}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <InstallButton compact />
            <button type="button" className="rounded-full" onClick={() => setProfileOpen(true)} aria-label="Edit profile">
              <Avatar id={profile.avatar} size={38} />
            </button>
          </div>
        </header>

        <main className="px-4 pt-5 pb-28 sm:px-6 lg:px-9 lg:pt-7 lg:pb-16">
          <Outlet context={shellContext} />
        </main>
      </div>

      {moreOpen ? (
        <div className="fixed inset-0 z-40 flex flex-col justify-end lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
            aria-label="Close more navigation"
            onClick={() => setMoreOpen(false)}
          />
          <div
            className="relative z-10 mx-2 mb-[calc(62px+env(safe-area-inset-bottom))] rounded-[22px] border-2 border-ink bg-paper p-3 shadow-hard-lg animate-pop-in"
            role="menu"
            aria-label="More navigation"
          >
            <div className="mb-2 flex items-center justify-between gap-2 px-1">
              <strong className="font-display text-base font-semibold text-ink">More pages</strong>
              <button
                type="button"
                className={`${iconBtn} size-[34px] rounded-[11px]`}
                aria-label="Close more navigation"
                onClick={() => setMoreOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {mobileExtra.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  role="menuitem"
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 font-display text-sm font-semibold transition-colors ${
                      isActive
                        ? 'border-ink bg-primary-soft text-ink shadow-hard-sm'
                        : 'border-line bg-surface-soft text-ink-soft'
                    }`
                  }
                >
                  <item.icon size={19} strokeWidth={2.4} className="shrink-0" />
                  <span className="truncate">{MOBILE_LABELS[item.to] ?? item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex items-stretch gap-0.5 border-t-2 border-ink bg-mobile-bar px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
        aria-label="Mobile navigation"
      >
        {mobilePrimary.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => (isActive ? mobileActive : mobileIdle)}
          >
            <item.icon size={20} strokeWidth={2.4} />
            <span>{MOBILE_LABELS[item.to] ?? item.label}</span>
          </NavLink>
        ))}
        {mobileExtra.length > 0 ? (
          <button
            type="button"
            className={extraActive && !moreOpen ? mobileActive : mobileIdle}
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((open) => !open)}
          >
            <MoreHorizontal size={20} strokeWidth={2.4} />
            <span>More</span>
          </button>
        ) : null}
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

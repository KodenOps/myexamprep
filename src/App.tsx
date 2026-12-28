import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './store/AppStore';
import { Admin } from './pages/Admin';
import { Duel } from './pages/Duel';
import { Exam } from './pages/Exam';
import { ExamResult } from './pages/ExamResult';
import { HomePage } from './pages/Home';
import { Learn } from './pages/Learn';
import { Aoc } from './pages/Aoc';
import { ReadRecommended } from './pages/ReadRecommended';
import { Onboarding } from './pages/Onboarding';
import { Progress } from './pages/Progress';
import { Guidelines } from './pages/Guidelines';
import { Flashcards } from './pages/Flashcards';
import { btn, card } from './lib/ui';

function AppRoutes() {
  const { state, status, loadError, reload } = useApp();

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div
          className={`${card} flex w-full max-w-[440px] flex-col items-center gap-3 px-6 py-8 text-center`}
          role="status"
        >
          <span
            className="size-[42px] animate-[spin_0.8s_linear_infinite] rounded-full border-4 border-primary-soft border-t-primary"
            aria-hidden="true"
          />
          <h1 className="font-display text-2xl font-semibold text-ink">Loading your prep…</h1>
          <p className="text-ink-soft">Checking your account and saved progress.</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div
          className={`${card} flex w-full max-w-[440px] flex-col items-center gap-3 px-6 py-8 text-center`}
          role="alert"
        >
          <h1 className="font-display text-2xl font-semibold text-ink">Could not load your account.</h1>
          <p className="text-ink-soft">{loadError ?? 'Try again in a moment.'}</p>
          <button type="button" className={btn('primary')} onClick={reload}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!state.profile) {
    return <Onboarding />;
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/aoc" element={<Aoc />} />
        <Route path="/duel" element={<Duel />} />
        <Route path="/read-recommended" element={<ReadRecommended />} />
        <Route path="/flashcards" element={<Flashcards />} />
        <Route path="/exam" element={<Exam />} />
        <Route path="/exam/results/:attemptId" element={<ExamResult />} />
        <Route path="/guidelines" element={<Guidelines />} />
        <Route path="/textbooks" element={<Navigate to="/guidelines" replace />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}

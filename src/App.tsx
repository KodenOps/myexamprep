import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './store/AppStore';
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

function AppRoutes() {
  const { state, status, loadError, reload } = useApp();

  if (status === 'loading') {
    return (
      <div className="app-state-screen">
        <div className="app-state-card" role="status">
          <span className="app-state-spinner" aria-hidden="true" />
          <h1>Loading your prep…</h1>
          <p>Checking your account and saved progress.</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="app-state-screen">
        <div className="app-state-card" role="alert">
          <h1>Could not load your account.</h1>
          <p>{loadError ?? 'Try again in a moment.'}</p>
          <button type="button" className="btn btn-primary" onClick={reload}>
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
      <Route path="/read-recommended" element={<ReadRecommended />} />
        <Route path="/flashcards" element={<Flashcards />} />
        <Route path="/exam" element={<Exam />} />
        <Route path="/exam/results/:attemptId" element={<ExamResult />} />
        <Route path="/guidelines" element={<Guidelines />} />
        <Route path="/textbooks" element={<Navigate to="/guidelines" replace />} />
        <Route path="/progress" element={<Progress />} />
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

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './store/AppStore';
import { Exam } from './pages/Exam';
import { ExamResult } from './pages/ExamResult';
import { HomePage } from './pages/Home';
import { Learn } from './pages/Learn';
import { Onboarding } from './pages/Onboarding';
import { Progress } from './pages/Progress';
import { Guidelines } from './pages/Guidelines';
import { Flashcards } from './pages/Flashcards';

function AppRoutes() {
  const { state } = useApp();

  if (!state.profile) {
    return <Onboarding />;
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/learn" element={<Learn />} />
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

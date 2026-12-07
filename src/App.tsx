import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppLayout } from './components/layout/AppLayout';
import { ProgressProvider } from './context/ProgressContext';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const LearningPathsPage = lazy(() =>
  import('./pages/LearningPathsPage').then((m) => ({ default: m.LearningPathsPage }))
);
const LessonPage = lazy(() =>
  import('./pages/LessonPage').then((m) => ({ default: m.LessonPage }))
);
const VisualLabPage = lazy(() =>
  import('./pages/VisualLabPage').then((m) => ({ default: m.VisualLabPage }))
);
const PracticeArenaPage = lazy(() =>
  import('./pages/PracticeArenaPage').then((m) => ({ default: m.PracticeArenaPage }))
);
const DailyChallengePage = lazy(() =>
  import('./pages/DailyChallengePage').then((m) => ({ default: m.DailyChallengePage }))
);
const AchievementsPage = lazy(() =>
  import('./pages/AchievementsPage').then((m) => ({ default: m.AchievementsPage }))
);
const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const MentorPage = lazy(() =>
  import('./pages/MentorPage').then((m) => ({ default: m.MentorPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="arena-card p-8 flex items-center justify-center text-sm text-[var(--text-secondary)]">
    Loading module...
  </div>
);

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ProgressProvider>
        <BrowserRouter>
          <AppLayout>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/learn" element={<LearningPathsPage />} />
                <Route path="/learn/:language/:lessonId" element={<LessonPage />} />
                <Route path="/visual-lab" element={<VisualLabPage />} />
                <Route path="/practice" element={<PracticeArenaPage />} />
                <Route path="/daily-challenge" element={<DailyChallengePage />} />
                <Route path="/achievements" element={<AchievementsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/mentor" element={<MentorPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </AppLayout>
        </BrowserRouter>
      </ProgressProvider>
    </ErrorBoundary>
  );
};

export default App;

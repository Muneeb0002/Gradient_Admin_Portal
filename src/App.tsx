import { Navigate, Route, Routes } from 'react-router-dom';
import { RouteTransitionLoader } from './components/common/RouteTransitionLoader';
import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AdminsPage } from './pages/AdminsPage';
import { BroadcastPage } from './pages/BroadcastPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { IssuesPage } from './pages/IssuesPage';
import { LoginPage } from './pages/LoginPage';
import { PastPapersPage } from './pages/PastPapersPage';
import { QuizzesPage } from './pages/QuizzesPage';
import { UsersPage } from './pages/UsersPage';

export default function App() {
  return (
    <>
      <RouteTransitionLoader />
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admins" element={<AdminsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/quizzes" element={<QuizzesPage />} />
            <Route path="/papers" element={<PastPapersPage />} />
            <Route path="/issues" element={<IssuesPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/broadcast" element={<BroadcastPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}

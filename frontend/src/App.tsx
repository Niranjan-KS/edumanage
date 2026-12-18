import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { Loading } from './components/common/UI';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import {
  StudentsPage,
  FacultyPage,
  CoursesPage,
  SubjectsPage,
  TimetablePage,
  ExamsPage,
  ResultsManagementPage,
  AnnouncementsPage,
} from './pages/ManagementPages';
import { AttendancePage } from './pages/AttendancePage';
import { FeesPage } from './pages/FeesPage';
import { StudentResultsPage } from './pages/StudentResultsPage';
import { ProfilePage, SettingsPage } from './pages/ProfilePage';
function Guard() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return user ? <AppLayout /> : <Navigate to="/login" replace />;
}
function RoleRoute({ children, roles }: { children: React.ReactNode; roles: string[] }) {
  const { user } = useAuth();
  return user && roles.includes(user.role) ? children : <Navigate to="/dashboard" replace />;
}
function ResultsRoute() {
  const { user } = useAuth();
  return user?.role === 'STUDENT' ? <StudentResultsPage /> : <ResultsManagementPage />;
}
export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route element={<Guard />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route
          path="students"
          element={
            <RoleRoute roles={['ADMIN', 'FACULTY']}>
              <StudentsPage />
            </RoleRoute>
          }
        />
        <Route
          path="faculty"
          element={
            <RoleRoute roles={['ADMIN']}>
              <FacultyPage />
            </RoleRoute>
          }
        />
        <Route path="courses" element={<CoursesPage />} />
        <Route
          path="subjects"
          element={
            <RoleRoute roles={['ADMIN', 'FACULTY']}>
              <SubjectsPage />
            </RoleRoute>
          }
        />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="timetable" element={<TimetablePage />} />
        <Route path="exams" element={<ExamsPage />} />
        <Route path="results" element={<ResultsRoute />} />
        <Route path="fees" element={<FeesPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route
          path="settings"
          element={
            <RoleRoute roles={['ADMIN']}>
              <SettingsPage />
            </RoleRoute>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

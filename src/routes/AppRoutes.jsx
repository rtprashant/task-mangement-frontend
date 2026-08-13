import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/rbac/ProtectedRoute';
import { AppShell } from '../components/layout/AppShell';
import LoginPage from '../pages/Login';
import DashboardPage from '../pages/Dashboard';
import ProjectsPage from '../pages/Projects';
import ProjectDetailPage from '../pages/ProjectDetail';
import TasksPage from '../pages/Tasks';
import TaskDetailPage from '../pages/TaskDetail';
import UsersPage from '../pages/Users';
import RolesPage from '../pages/Roles';
import ProfilePage from '../pages/Profile';
import UnauthorizedPage from '../pages/Unauthorized';
import NotFoundPage from '../pages/NotFound';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route
          path="/projects"
          element={
            <ProtectedRoute permission="projects:read">
              <ProjectsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/:id"
          element={
            <ProtectedRoute permission="projects:read">
              <ProjectDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute permission="tasks:read">
              <TasksPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks/:id"
          element={
            <ProtectedRoute permission="tasks:read">
              <TaskDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute permission="users:read">
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/roles"
          element={
            <ProtectedRoute permission="roles:read">
              <RolesPage />
            </ProtectedRoute>
          }
        />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

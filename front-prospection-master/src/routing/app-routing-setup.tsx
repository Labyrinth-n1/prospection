import { lazy, Suspense } from 'react';
import { Route, Routes, Navigate } from 'react-router';
import { Layout27 } from '@/components/layouts/layout-27';
import { PrivateRoute, RoleGuard } from '@/infrastructure/auth';

// Lazy load pages for code splitting
const DashboardPage = lazy(() => import('@/presentation/pages/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })));
const ClientsListPage = lazy(() => import('@/presentation/pages/clients/ClientsListPage').then(m => ({ default: m.ClientsListPage })));
const ClientDetailPage = lazy(() => import('@/presentation/pages/clients/ClientDetailPage').then(m => ({ default: m.ClientDetailPage })));
const VisitsListPage = lazy(() => import('@/presentation/pages/visits/VisitsListPage').then(m => ({ default: m.VisitsListPage })));
const VisitDetailPage = lazy(() => import('@/presentation/pages/visits/VisitDetailPage').then(m => ({ default: m.VisitDetailPage })));
const VisitsCalendarPage = lazy(() => import('@/presentation/pages/visits/VisitsCalendarPage').then(m => ({ default: m.VisitsCalendarPage })));
const FollowUpsListPage = lazy(() => import('@/presentation/pages/follow-ups/FollowUpsListPage').then(m => ({ default: m.FollowUpsListPage })));
const RemindersListPage = lazy(() => import('@/presentation/pages/reminders/RemindersListPage').then(m => ({ default: m.RemindersListPage })));
const ProfilePage = lazy(() => import('@/presentation/pages/settings/ProfilePage').then(m => ({ default: m.ProfilePage })));
const SecurityPage = lazy(() => import('@/presentation/pages/settings/SecurityPage').then(m => ({ default: m.SecurityPage })));
const RolesListPage = lazy(() => import('@/presentation/pages/settings/RolesListPage').then(m => ({ default: m.RolesListPage })));

// Users pages
const UsersListPage = lazy(() => import('@/presentation/pages/users/UsersListPage').then(m => ({ default: m.UsersListPage })));
const UserDetailPage = lazy(() => import('@/presentation/pages/users/UserDetailPage').then(m => ({ default: m.UserDetailPage })));
const UserTeamPage = lazy(() => import('@/presentation/pages/users/UserTeamPage').then(m => ({ default: m.UserTeamPage })));
const UserStatsPage = lazy(() => import('@/presentation/pages/users/UserStatsPage').then(m => ({ default: m.UserStatsPage })));

// Auth pages
const LoginPage = lazy(() => import('@/presentation/pages/auth/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/presentation/pages/auth/RegisterPage').then(m => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/presentation/pages/auth/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('@/presentation/pages/auth/ResetPasswordPage').then(m => ({ default: m.ResetPasswordPage })));

// Loading fallback component
function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );
}

export function AppRoutingSetup() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected routes with Layout */}
        <Route element={<PrivateRoute><Layout27 /></PrivateRoute>}>
          {/* Dashboard */}
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Clients */}
          <Route path="/clients" element={<ClientsListPage />} />
          <Route path="/clients/:id" element={<ClientDetailPage />} />

          {/* Visits */}
          <Route path="/visits" element={<Navigate to="/visits/calendar" replace />} />
          <Route path="/visits/list" element={<VisitsListPage />} />
          <Route path="/visits/calendar" element={<VisitsCalendarPage />} />
          <Route path="/visits/create" element={<VisitDetailPage />} />
          <Route path="/visits/:id" element={<VisitDetailPage />} />

          {/* Follow-ups */}
          <Route path="/follow-ups" element={<FollowUpsListPage />} />

          {/* Reminders */}
          <Route path="/reminders" element={<RemindersListPage />} />

          {/* Users - Admin/Manager only */}
          <Route 
            path="/users" 
            element={
              <RoleGuard requiredPermission="view-user">
                <UsersListPage />
              </RoleGuard>
            } 
          />
          <Route 
            path="/users/stats" 
            element={
              <RoleGuard requiredPermission="view-user">
                <UserStatsPage />
              </RoleGuard>
            } 
          />
          <Route 
            path="/users/team" 
            element={
              <RoleGuard requiredPermission="view-team-data">
                <UserTeamPage />
              </RoleGuard>
            } 
          />
          <Route 
            path="/users/:id" 
            element={
              <RoleGuard requiredPermission="view-user">
                <UserDetailPage />
              </RoleGuard>
            } 
          />

          {/* Settings */}
          <Route path="/settings/profile" element={<ProfilePage />} />
          <Route path="/settings/security" element={<SecurityPage />} />
          
          {/* Roles - Admin only */}
          <Route 
            path="/settings/roles" 
            element={
              <RoleGuard requiredPermission="manage-roles">
                <RolesListPage />
              </RoleGuard>
            } 
          />
        </Route>

        {/* Catch all - redirect to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}

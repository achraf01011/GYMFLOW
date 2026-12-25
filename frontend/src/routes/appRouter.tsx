import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RoutePlaceholder } from '@/components/shared/RoutePlaceholder';
import { RouteLoading } from '@/components/shared/RouteLoading';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { RequireRole } from './RequireRole';

const LandingPage = lazy(() => import('@/features/auth/pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const RoleDashboardPage = lazy(() => import('@/features/dashboard/pages/RoleDashboardPage').then((m) => ({ default: m.RoleDashboardPage })));
const CoachDashboardPage = lazy(() => import('@/features/dashboard/pages/CoachDashboardPage').then((m) => ({ default: m.CoachDashboardPage })));
const CoachManagementPage = lazy(() => import('@/features/coaches/pages/CoachManagementPage').then((m) => ({ default: m.CoachManagementPage })));
const AdherentDashboardPage = lazy(() => import('@/features/dashboard/pages/AdherentDashboardPage').then((m) => ({ default: m.AdherentDashboardPage })));
const DashboardStatsRedirect = lazy(() => import('@/features/dashboard/pages/DashboardStatsRedirect').then((m) => ({ default: m.DashboardStatsRedirect })));
const MemberDetailsPage = lazy(() => import('@/features/members/pages/MemberDetailsPage').then((m) => ({ default: m.MemberDetailsPage })));
const MemberEditorPage = lazy(() => import('@/features/members/pages/MemberEditorPage').then((m) => ({ default: m.MemberEditorPage })));
const MembersPage = lazy(() => import('@/features/members/pages/MembersPage').then((m) => ({ default: m.MembersPage })));
const ReportsPage = lazy(() => import('@/features/reports/pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const ProgressPage = lazy(() => import('@/features/progress/pages/ProgressPage').then((m) => ({ default: m.ProgressPage })));
const DomainPage = lazy(() => import('@/features/shared/pages/DomainPage').then((m) => ({ default: m.DomainPage })));
const AdminSubscriptionsPage = lazy(() => import('@/features/subscriptions/pages/AdminSubscriptionsPage').then((m) => ({ default: m.AdminSubscriptionsPage })));
const AdminPlansPage = lazy(() => import('@/features/subscriptions/pages/AdminPlansPage').then((m) => ({ default: m.AdminPlansPage })));
const AdminPaymentsPage = lazy(() => import('@/features/payments/pages/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage })));
const MySubscriptionPage = lazy(() => import('@/features/subscriptions/pages/MySubscriptionPage').then((m) => ({ default: m.MySubscriptionPage })));
const CourseManagementPage = lazy(() => import('@/features/classes/pages/CourseManagementPage').then((m) => ({ default: m.CourseManagementPage })));
const SessionManagementPage = lazy(() => import('@/features/schedule/pages/SessionManagementPage').then((m) => ({ default: m.SessionManagementPage })));
const ReservationsManagementPage = lazy(() => import('@/features/reservations/pages/ReservationsManagementPage').then((m) => ({ default: m.ReservationsManagementPage })));
const WeeklySchedulePage = lazy(() => import('@/features/schedule/pages/WeeklySchedulePage').then((m) => ({ default: m.WeeklySchedulePage })));
const SessionDetailsPage = lazy(() => import('@/features/reservations/pages/SessionDetailsPage').then((m) => ({ default: m.SessionDetailsPage })));

const adminPages = [
  ['access', 'accessLogs', 'Historique des accès au club.'],
] as const;

function adminChildren() {
  return [
    { index: true, element: <Navigate to="dashboard" replace /> },
    { path: 'dashboard', element: <RoleDashboardPage /> },
    { path: 'members', element: <MembersPage /> },
    { path: 'members/new', element: <MemberEditorPage /> },
    { path: 'members/:memberId', element: <MemberDetailsPage /> },
    { path: 'members/:memberId/edit', element: <MemberEditorPage /> },
    { path: 'subscriptions', element: <AdminSubscriptionsPage /> },
    { path: 'plans', element: <AdminPlansPage /> },
    { path: 'payments', element: <AdminPaymentsPage /> },
    { path: 'classes', element: <CourseManagementPage /> },
    { path: 'schedule', element: <WeeklySchedulePage /> },
    { path: 'schedule/manage', element: <SessionManagementPage /> },
    { path: 'sessions/:sessionId', element: <SessionDetailsPage /> },
    { path: 'reservations', element: <ReservationsManagementPage /> },
    { path: 'coaches', element: <CoachManagementPage /> },
    ...adminPages.map(([path, collection, description]) => ({ path, element: <DomainPage collection={collection} description={description} /> })),
    { path: 'progress', element: <ProgressPage /> },
    { path: 'reports', element: <ReportsPage /> },
    { path: 'settings', element: <SettingsPage /> },
  ];
}

function roleChildren(role: 'COACH' | 'ADHERENT') {
  const entries = role === 'COACH'
    ? [['progress', 'progressRecords']] as const
    : [['classes', 'sessions'], ['progress', 'progressRecords'], ['profile', 'users']] as const;
  return [
    { index: true, element: <Navigate to="dashboard" replace /> },
    { path: 'dashboard', element: role === 'COACH' ? <CoachDashboardPage /> : <AdherentDashboardPage /> },
    ...(role === 'ADHERENT' ? [{ path: 'subscription', element: <MySubscriptionPage /> }] : []),
    ...(role === 'COACH' ? [
      { path: 'schedule', element: <WeeklySchedulePage /> },
      { path: 'schedule/manage', element: <SessionManagementPage /> },
      { path: 'sessions/:sessionId', element: <SessionDetailsPage /> },
      { path: 'classes', element: <CourseManagementPage /> },
      { path: 'members', element: <ReservationsManagementPage /> },
    ] : [{ path: 'reservations', element: <ReservationsManagementPage /> }, { path: 'sessions/:sessionId', element: <SessionDetailsPage /> }]),
    ...entries.map(([path, collection]) => ({
      path,
      element: path === 'progress'
        ? <ProgressPage />
        : path === 'classes' && role === 'ADHERENT'
          ? <WeeklySchedulePage />
          : <DomainPage collection={collection} description={role === 'COACH' ? 'Espace de suivi lié à votre activité de coaching.' : 'Données personnelles de votre espace adhérent.'} />,
    })),
  ];
}

function withLoading(element: React.ReactNode) {
  return <Suspense fallback={<RouteLoading />}>{element}</Suspense>;
}

export const appRouter = createBrowserRouter([
  { path: '/', element: withLoading(<LandingPage />) },
  { path: '/login', element: withLoading(<LoginPage />) },
  { path: '/register', element: withLoading(<RegisterPage />) },
  { path: '/forbidden', element: <RoutePlaceholder title="Accès non autorisé" description="Votre compte ne dispose pas des droits nécessaires pour ouvrir cet espace." /> },
  { path: '/admin', element: <RequireRole allowedRoles={['ADMIN']} />, children: [{ element: <DashboardLayout role="ADMIN" />, children: adminChildren() }] },
  { path: '/coach', element: <RequireRole allowedRoles={['COACH']} />, children: [{ element: <DashboardLayout role="COACH" />, children: roleChildren('COACH') }] },
  { path: '/adherent', element: <RequireRole allowedRoles={['ADHERENT']} />, children: [{ element: <DashboardLayout role="ADHERENT" />, children: roleChildren('ADHERENT') }] },
  { path: '/dashboard/stats', element: withLoading(<DashboardStatsRedirect />) },
  { path: '*', element: <RoutePlaceholder title="Page introuvable" description="Cette adresse ne correspond à aucune route GYMFLOW configurée." /> },
]);

import { useEffect, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  Card,
  SplashScreen,
  useAuthContext,
  useLocale,
  useRole,
  type StaffAbility,
} from '@servexa/shared';
import { PortalLogin } from '../modules/auth/PortalLogin';
import { ContractDetail, ContractsList } from '../modules/contracts';
import { CustomerDetail, CustomersList } from '../modules/customers';
import { PortalDashboard } from '../modules/dashboard';
import { ImportDetail, ImportWizard, ImportsHistory, IMPORT_ABILITIES } from '../modules/imports';
import { SettingsScreen } from '../modules/settings';
import { DeviceDetail, DevicesList } from '../modules/devices';
import { UsersList } from '../modules/users';
import {
  BulkSchedule,
  VisitBoard,
  VisitCalendar,
  VisitDetail,
  VisitsList,
} from '../modules/visits';
import { PortalChangePassword, PortalProfile } from './PortalProfile';
import { PortalShell } from './PortalShell';
import { firstPermittedPath } from './sections';

function PortalSectionPlaceholder({ title }: { title: string }) {
  const { t } = useLocale();
  return (
    <div className="portal-users-screen">
      <header className="portal-page-header">
        <div>
          <h1 className="portal-page-header__title">{title}</h1>
        </div>
      </header>
      <Card>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
          {t.portal.placeholders.comingSoonDesc}
        </p>
      </Card>
    </div>
  );
}

export function PortalProtectedRoute({
  children,
  ability,
}: {
  children: ReactNode;
  /** One ability, or several that are all required. */
  ability?: StaffAbility | readonly StaffAbility[];
}) {
  const { user, loading, logout } = useAuthContext();
  const { t } = useLocale();
  const { canAccessPortal, can } = useRole();
  const location = useLocation();

  useEffect(() => {
    if (!loading && user && !canAccessPortal) {
      void logout();
    }
  }, [loading, user, canAccessPortal, logout]);

  if (loading) {
    return <SplashScreen label={t.dashboard.loading} />;
  }

  if (!user) {
    const intendedDestination = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: intendedDestination }}
      />
    );
  }

  if (!canAccessPortal) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ portalDenied: true }}
      />
    );
  }

  const required: readonly StaffAbility[] = ability === undefined ? [] : typeof ability === 'string' ? [ability] : ability;
  if (!required.every((item) => can(item))) {
    return <Navigate to={firstPermittedPath(can)} replace />;
  }

  return <PortalShell>{children}</PortalShell>;
}

export function PortalRouter() {
  const { loading } = useAuthContext();
  const { t } = useLocale();

  if (loading) {
    return <SplashScreen label={t.dashboard.loading} />;
  }

  return (
    <Routes>
      <Route path="/login" element={<PortalLogin />} />
      <Route
        path="/"
        element={
          <PortalProtectedRoute ability="view_reports">
            <PortalDashboard />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/customers"
        element={
          <PortalProtectedRoute ability="manage_customers">
            <CustomersList />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/customers/:id"
        element={
          <PortalProtectedRoute ability="manage_customers">
            <CustomerDetail />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/contracts"
        element={
          <PortalProtectedRoute ability="manage_contracts">
            <ContractsList />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/contracts/:id"
        element={
          <PortalProtectedRoute ability="manage_contracts">
            <ContractDetail />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/devices"
        element={
          <PortalProtectedRoute ability="manage_devices">
            <DevicesList />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/devices/:id"
        element={
          <PortalProtectedRoute ability="manage_devices">
            <DeviceDetail />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/visits"
        element={
          <PortalProtectedRoute ability="view_all_visits">
            <VisitsList />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/visits/board"
        element={
          <PortalProtectedRoute ability="view_all_visits">
            <VisitBoard />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/visits/calendar"
        element={
          <PortalProtectedRoute ability="view_all_visits">
            <VisitCalendar />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/visits/schedule"
        element={
          <PortalProtectedRoute ability="schedule_visits">
            <BulkSchedule />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/visits/:id"
        element={
          <PortalProtectedRoute ability="view_all_visits">
            <VisitDetail />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/warranties"
        element={
          <PortalProtectedRoute ability="view_reports">
            <PortalSectionPlaceholder title={t.portal.nav.warranties} />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <PortalProtectedRoute ability="manage_users">
            <UsersList />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/imports"
        element={
          <PortalProtectedRoute ability={IMPORT_ABILITIES}>
            <ImportsHistory />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/imports/new"
        element={
          <PortalProtectedRoute ability={IMPORT_ABILITIES}>
            <ImportWizard />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/imports/:id"
        element={
          <PortalProtectedRoute ability={IMPORT_ABILITIES}>
            <ImportDetail />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <PortalProtectedRoute ability="manage_settings">
            <SettingsScreen />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PortalProtectedRoute>
            <PortalProfile />
          </PortalProtectedRoute>
        }
      />
      <Route
        path="/profile/password"
        element={
          <PortalProtectedRoute>
            <PortalChangePassword />
          </PortalProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

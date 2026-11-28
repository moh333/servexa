import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Login, useAuth } from '../modules/auth';
import {
  ContractDetail,
  ContractForm,
  ContractsList,
} from '../modules/contracts';
import {
  CustomerDetail,
  CustomerForm,
  CustomersList,
} from '../modules/customers';
import { Dashboard } from '../modules/dashboard';
import {
  DeviceDetail,
  DeviceForm,
  DevicesList,
} from '../modules/devices';
import {
  About,
  ChangePassword,
  More,
  Privacy,
  Profile,
  Settings,
} from '../modules/more';
import {
  VisitDetail,
  VisitForm,
  VisitsList,
} from '../modules/visits';
import { WarrantiesList } from '../modules/warranties';
import { SplashScreen } from '../shared/components/ui';
import { useLocale } from '../shared/context/LocaleContext';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const { t } = useLocale();
  const location = useLocation();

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

  return <>{children}</>;
}

export function AppRouter() {
  const { loading } = useAuth();
  const { t } = useLocale();

  if (loading) {
    return <SplashScreen label={t.dashboard.loading} />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customers"
        element={
          <ProtectedRoute>
            <CustomersList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customers/new"
        element={
          <ProtectedRoute>
            <CustomerForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customers/:id"
        element={
          <ProtectedRoute>
            <CustomerDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customers/:id/edit"
        element={
          <ProtectedRoute>
            <CustomerForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contracts"
        element={
          <ProtectedRoute>
            <ContractsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contracts/new"
        element={
          <ProtectedRoute>
            <ContractForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contracts/:id"
        element={
          <ProtectedRoute>
            <ContractDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contracts/:id/edit"
        element={
          <ProtectedRoute>
            <ContractForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/devices"
        element={
          <ProtectedRoute>
            <DevicesList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/devices/new"
        element={
          <ProtectedRoute>
            <DeviceForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/devices/:id"
        element={
          <ProtectedRoute>
            <DeviceDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/devices/:id/edit"
        element={
          <ProtectedRoute>
            <DeviceForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/visits"
        element={
          <ProtectedRoute>
            <VisitsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/visits/new"
        element={
          <ProtectedRoute>
            <VisitForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/visits/:id"
        element={
          <ProtectedRoute>
            <VisitDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/visits/:id/edit"
        element={
          <ProtectedRoute>
            <VisitForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/warranties"
        element={
          <ProtectedRoute>
            <WarrantiesList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/more"
        element={
          <ProtectedRoute>
            <More />
          </ProtectedRoute>
        }
      />
      <Route
        path="/more/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/more/password"
        element={
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        }
      />
      <Route
        path="/more/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/more/about"
        element={
          <ProtectedRoute>
            <About />
          </ProtectedRoute>
        }
      />
      <Route
        path="/more/privacy"
        element={
          <ProtectedRoute>
            <Privacy />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

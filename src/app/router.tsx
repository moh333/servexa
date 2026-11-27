import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Login, useAuth } from '../modules/auth';
import { Dashboard } from '../modules/dashboard';
import { Spinner } from '../shared/components/ui';
import { useLocale } from '../shared/context/LocaleContext';

const LOADER_STYLE = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 'var(--space-3)',
  paddingBlock: 'var(--space-10)',
  paddingInline: 'var(--space-5)',
  color: 'var(--color-primary)',
} as const;

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const { t } = useLocale();

  if (loading) {
    return (
      <div style={LOADER_STYLE}>
        <Spinner size="lg" label={t.dashboard.loading} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function AppRouter() {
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
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

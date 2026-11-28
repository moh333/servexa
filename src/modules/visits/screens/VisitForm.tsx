import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  Button,
  Card,
  LanguageToggle,
  Spinner,
  ThemeToggle,
} from '../../../shared/components/ui';
import { useAuthContext } from '../../../shared/context/AuthContext';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useRole } from '../../../shared/lib/useRole';
import { listKnownEngineers } from '../api/visits.api';
import { VisitForm as VisitFormComponent } from '../components/VisitForm';
import { useVisit } from '../hooks/useVisit';
import { useVisitMutations } from '../hooks/useVisitMutations';
import type { VisitEngineerSummary, VisitPayload } from '../types';
import '../visits.css';

export function VisitFormScreen() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const visitId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, locale, t } = useLocale();
  const { user } = useAuthContext();
  const { isAdmin } = useRole();

  const {
    visit,
    loading: loadingVisit,
    error: visitError,
    reload,
  } = useVisit(visitId);

  const { saving, mutationError, create, update } = useVisitMutations();
  const [engineers, setEngineers] = useState<VisitEngineerSummary[]>([]);
  const [loadingEngineers, setLoadingEngineers] = useState<boolean>(isAdmin);

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    let active = true;

    const currentUserSummary: VisitEngineerSummary | null = user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          role_label: user.role_label,
        }
      : null;

    listKnownEngineers(currentUserSummary)
      .then((list) => {
        if (active) {
          setEngineers(list);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingEngineers(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isAdmin, user, locale]);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleCancel = () => {
    if (isEdit && visitId) {
      navigate(`/visits/${visitId}`);
    } else {
      navigate('/visits');
    }
  };

  const handleSubmit = async (payload: VisitPayload) => {
    try {
      if (isEdit && visitId) {
        const updated = await update(visitId, payload);
        navigate(`/visits/${updated.id}`, { replace: true });
      } else {
        const created = await create(payload);
        navigate(`/visits/${created.id}`, { replace: true });
      }
    } catch {
      // 422 field validation errors are stored in mutationError and displayed per field
    }
  };

  const isLoading = (isAdmin && loadingEngineers) || (isEdit && loadingVisit);

  const mergedEngineers = [...engineers];
  if (
    visit?.engineer &&
    !mergedEngineers.some((person) => person.id === visit.engineer?.id)
  ) {
    mergedEngineers.push(visit.engineer);
  }

  return (
    <div className="visits-screen">
      <header className="visits-topbar">
        <div className="visits-topbar__row">
          <div className="visits-topbar__title-group">
            <Button
              variant="ghost"
              onClick={handleCancel}
              icon={<BackIcon size={16} strokeWidth={1.75} />}
            >
              {t.visits.actions.back}
            </Button>
          </div>
          <div className="visits-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="visits-topbar__row">
          <h1 className="visits-topbar__title">
            {isEdit ? t.visits.editVisit : t.visits.addVisit}
          </h1>
        </div>
      </header>

      <main className="visits-body">
        {isLoading ? (
          <Card className="visits-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : isEdit && (visitError || !visit) ? (
          <Card className="visits-empty" role="alert">
            <span
              className="visits-empty__icon visits-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="visits-empty__title">
              {visitError ?? t.errors.visitLoadFailed}
            </p>
            <Button
              variant="secondary"
              onClick={reload}
              icon={<RefreshCw size={16} strokeWidth={1.75} />}
            >
              {t.dashboard.retry}
            </Button>
          </Card>
        ) : (
          <VisitFormComponent
            key={visit ? `edit-visit-${visit.id}` : 'create-visit'}
            initialVisit={visit}
            engineers={mergedEngineers}
            saving={saving}
            apiError={mutationError}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        )}
      </main>
    </div>
  );
}

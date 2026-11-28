import { useId, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  ClipboardCheck,
  Cpu,
  Edit3,
  FileText,
  Home,
  MoreHorizontal,
  Package,
  PenTool,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  BottomNav,
  BottomSheet,
  Button,
  Card,
  Input,
  LanguageToggle,
  Spinner,
  StatusBadge,
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useRole } from '../../../shared/lib/useRole';
import { TransitionButtons } from '../components/TransitionButtons';
import {
  formatScheduledTime,
  isVisitOverdue,
} from '../components/VisitCard';
import { VisitTypeBadge } from '../components/VisitTypeBadge';
import { useVisit } from '../hooks/useVisit';
import { useVisitMutations } from '../hooks/useVisitMutations';
import type { VisitStatus } from '../types';
import '../visits.css';

export function VisitDetail() {
  const { id } = useParams<{ id: string }>();
  const visitId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, locale, t } = useLocale();
  const { isViewer } = useRole();

  const findingsSheetId = useId();
  const actionsTakenSheetId = useId();
  const partsUsedSheetId = useId();

  const { visit, loading, error, setVisit, reload } = useVisit(visitId);
  const {
    deleting,
    transitioningTo,
    mutationError,
    clearMutationError,
    remove,
    transition,
  } = useVisitMutations();

  const [confirmingDelete, setConfirmingDelete] = useState<boolean>(false);
  const [completeSheetOpen, setCompleteSheetOpen] = useState<boolean>(false);
  const [findings, setFindings] = useState<string>('');
  const [actionsTaken, setActionsTaken] = useState<string>('');
  const [partsUsed, setPartsUsed] = useState<string>('');
  const [customerSignature, setCustomerSignature] = useState<string>('');

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleOpenCompleteSheet = () => {
    clearMutationError();
    setFindings(visit?.findings ?? '');
    setActionsTaken(visit?.actions_taken ?? '');
    setPartsUsed(visit?.parts_used ?? '');
    setCustomerSignature(visit?.customer_signature ?? '');
    setCompleteSheetOpen(true);
  };

  const handleTransition = async (nextStatus: VisitStatus) => {
    if (!visit) {
      return;
    }
    try {
      const updated = await transition(visit.id, nextStatus);
      setVisit(updated);
    } catch {
      // mutationError is captured by useVisitMutations and rendered in TransitionButtons
    }
  };

  const handleConfirmComplete = async () => {
    if (!visit) {
      return;
    }
    try {
      const updated = await transition(visit.id, {
        status: 'completed',
        findings,
        actions_taken: actionsTaken.trim() ? actionsTaken.trim() : null,
        parts_used: partsUsed.trim() ? partsUsed.trim() : null,
        customer_signature: customerSignature.trim()
          ? customerSignature.trim()
          : null,
      });
      setVisit(updated);
      setCompleteSheetOpen(false);
    } catch {
      // 422 message on findings is captured in mutationError and shown on the findings field
    }
  };

  const handleConfirmDelete = async () => {
    if (!visit) {
      return;
    }
    try {
      await remove(visit.id);
      navigate('/visits', { replace: true });
    } catch {
      // mutationError is captured by useVisitMutations
    }
  };

  const sheetFieldError = (key: string): string | undefined => {
    const list = mutationError?.errors?.[key];
    return Array.isArray(list) && list.length > 0 ? list.join(' ') : undefined;
  };

  const findingsSheetErr =
    sheetFieldError('findings') ||
    (completeSheetOpen && mutationError && !mutationError.errors?.findings
      ? mutationError.message
      : undefined);
  const actionsSheetErr = sheetFieldError('actions_taken');
  const partsSheetErr = sheetFieldError('parts_used');
  const signatureSheetErr = sheetFieldError('customer_signature');

  const navItems: BottomNavProps['items'] = [
    {
      key: 'home',
      label: t.nav.home,
      icon: <Home size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/'),
    },
    {
      key: 'visits',
      label: t.nav.visits,
      icon: <ClipboardCheck size={24} strokeWidth={1.75} />,
      active: true,
      onSelect: () => navigate('/visits'),
    },
    {
      key: 'devices',
      label: t.nav.devices,
      icon: <Cpu size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/devices'),
    },
    {
      key: 'warranties',
      label: t.nav.warranties,
      icon: <ShieldAlert size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/warranties'),
    },
    {
      key: 'more',
      label: t.nav.more,
      icon: <MoreHorizontal size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/more'),
    },
  ];

  const overdue = visit ? isVisitOverdue(visit) : false;
  const isCompleting = transitioningTo === 'completed';

  return (
    <div className="visits-screen">
      <header className="visits-topbar">
        <div className="visits-topbar__row">
          <div className="visits-topbar__title-group">
            <Button
              variant="ghost"
              onClick={() => navigate('/visits')}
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
          <h1 className="visits-topbar__title">{t.visits.visitDetails}</h1>
        </div>
      </header>

      <main className="visits-body">
        {loading ? (
          <Card className="visits-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : error || !visit ? (
          <Card className="visits-empty" role="alert">
            <span
              className="visits-empty__icon visits-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="visits-empty__title">
              {error ?? t.errors.visitLoadFailed}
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
          <Card>
            <div className="visit-detail-header">
              <div className="visit-detail-header__badges">
                <StatusBadge
                  status={visit.status}
                  label={visit.status_label}
                />
                <VisitTypeBadge type={visit.type} label={visit.type_label} />
              </div>
              <h2 className="visit-detail-header__title">
                {visit.title || visit.type_label}
              </h2>
            </div>

            <div className="visit-detail-list">
              <div className="visit-detail-row">
                <span className="visit-detail-row__label">
                  {t.visits.fields.device}
                </span>
                <span className="visit-detail-row__value">
                  {visit.device ? (
                    <Link
                      to={`/devices/${visit.device.id}`}
                      className="visit-detail-device-link"
                    >
                      <Cpu size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>{visit.device.name}</span>
                    </Link>
                  ) : (
                    t.visits.fields.notSpecified
                  )}
                </span>
              </div>

              <div className="visit-detail-row">
                <span className="visit-detail-row__label">
                  {t.visits.fields.customer}
                </span>
                <span className="visit-detail-row__value">
                  {visit.customer ? (
                    <Link
                      to={`/customers/${visit.customer.id}`}
                      className="visit-detail-device-link"
                    >
                      <Building2
                        size={16}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>
                        {visit.customer.name} ({visit.customer.city})
                      </span>
                    </Link>
                  ) : (
                    t.visits.fields.notSpecified
                  )}
                </span>
              </div>

              <div className="visit-detail-row">
                <span className="visit-detail-row__label">
                  {t.visits.fields.contract}
                </span>
                <span className="visit-detail-row__value">
                  {visit.contract ? (
                    <Link
                      to={`/contracts/${visit.contract.id}`}
                      className="visit-detail-device-link"
                    >
                      <FileText
                        size={16}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>
                        {visit.contract.reference} ({visit.contract.coverage_basis})
                      </span>
                    </Link>
                  ) : (
                    t.visits.fields.notSpecified
                  )}
                </span>
              </div>

              <div className="visit-detail-row">
                <span className="visit-detail-row__label">
                  {t.visits.fields.engineer}
                </span>
                <span className="visit-detail-row__value">
                  {visit.engineer?.name ??
                    visit.engineer_name ??
                    t.visits.fields.notSpecified}
                </span>
              </div>

              <div className="visit-detail-row">
                <span className="visit-detail-row__label">
                  {t.visits.fields.type}
                </span>
                <span className="visit-detail-row__value">
                  {visit.type_label}
                </span>
              </div>

              <div className="visit-detail-row">
                <span className="visit-detail-row__label">
                  {t.visits.fields.status}
                </span>
                <span className="visit-detail-row__value">
                  {visit.status_label}
                </span>
              </div>

              <div className="visit-detail-row">
                <span className="visit-detail-row__label">
                  {t.visits.fields.scheduledAt}
                </span>
                <span
                  className={`visit-detail-row__value visit-detail-row__value--ltr ${overdue ? 'visit-detail-row__value--overdue' : ''}`.trim()}
                >
                  {formatScheduledTime(visit.scheduled_at, locale) ||
                    t.visits.fields.notSpecified}
                </span>
              </div>

              <div className="visit-detail-row">
                <span className="visit-detail-row__label">
                  {t.visits.fields.completedAt}
                </span>
                <span className="visit-detail-row__value visit-detail-row__value--ltr">
                  {visit.completed_at
                    ? formatScheduledTime(visit.completed_at, locale)
                    : t.visits.fields.notSpecified}
                </span>
              </div>

              <div className="visit-detail-notes">
                <span className="visit-detail-row__label">
                  {t.visits.fields.findings}
                </span>
                <p className="visit-detail-notes__text">
                  {visit.findings || t.visits.fields.notSpecified}
                </p>
              </div>

              <div className="visit-detail-notes">
                <span className="visit-detail-row__label">
                  {t.visits.fields.actionsTaken}
                </span>
                <p className="visit-detail-notes__text">
                  {visit.actions_taken || t.visits.fields.notSpecified}
                </p>
              </div>

              <div className="visit-detail-notes">
                <span className="visit-detail-row__label">
                  {t.visits.fields.partsUsed}
                </span>
                <p className="visit-detail-notes__text">
                  {visit.parts_used || t.visits.fields.notSpecified}
                </p>
              </div>

              <div className="visit-detail-row">
                <span className="visit-detail-row__label">
                  {t.visits.fields.customerSignature}
                </span>
                <span className="visit-detail-row__value">
                  {visit.customer_signature || t.visits.fields.notSpecified}
                </span>
              </div>

              <div className="visit-detail-notes">
                <span className="visit-detail-row__label">
                  {t.visits.fields.notes}
                </span>
                <p className="visit-detail-notes__text">
                  {visit.notes || t.visits.fields.notSpecified}
                </p>
              </div>
            </div>

            {!isViewer ? (
              <TransitionButtons
                currentStatus={visit.status}
                transitioningTo={transitioningTo}
                error={!completeSheetOpen ? mutationError : null}
                onTransition={handleTransition}
                onRequestComplete={handleOpenCompleteSheet}
              />
            ) : null}

            {!isViewer ? (
              <div className="visit-detail-actions">
                {confirmingDelete ? (
                  <div className="visit-delete-confirm" role="alertdialog">
                    <h3 className="visit-delete-confirm__title">
                      {t.visits.actions.confirmDeleteTitle}
                    </h3>
                    <p className="visit-delete-confirm__message">
                      {t.visits.actions.confirmDeleteMessage}
                    </p>
                    <div className="visit-detail-actions__row">
                      <Button
                        variant="primary"
                        loading={deleting}
                        onClick={handleConfirmDelete}
                      >
                        {deleting
                          ? t.visits.actions.deleting
                          : t.visits.actions.confirmDeleteButton}
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={deleting}
                        onClick={() => setConfirmingDelete(false)}
                      >
                        {t.visits.actions.cancel}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="visit-detail-actions__row">
                    <Button
                      variant="primary"
                      icon={<Edit3 size={16} strokeWidth={1.75} />}
                      onClick={() => navigate(`/visits/${visit.id}/edit`)}
                    >
                      {t.visits.actions.edit}
                    </Button>
                    <Button
                      variant="secondary"
                      icon={<Trash2 size={16} strokeWidth={1.75} />}
                      onClick={() => setConfirmingDelete(true)}
                    >
                      {t.visits.actions.delete}
                    </Button>
                  </div>
                )}
              </div>
            ) : null}
          </Card>
        )}
      </main>

      {/* Complete Visit Bottom Sheet */}
      <BottomSheet
        open={completeSheetOpen}
        title={t.visits.transitions.completeSheetTitle}
        closeLabel={t.controls.closeSheet}
        onClose={() => setCompleteSheetOpen(false)}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={isCompleting}
              onClick={() => setCompleteSheetOpen(false)}
            >
              {t.visits.actions.cancel}
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={isCompleting}
              onClick={handleConfirmComplete}
            >
              {isCompleting
                ? t.visits.transitions.completing
                : t.visits.transitions.confirmComplete}
            </Button>
          </>
        }
      >
        <div className="ui-field">
          <label htmlFor={findingsSheetId} className="ui-field__label">
            {t.visits.fields.findings}
          </label>
          <div
            className={`visit-textarea-wrapper ${findingsSheetErr ? 'visit-textarea-wrapper--error' : ''}`.trim()}
          >
            <span className="visit-textarea__icon" aria-hidden="true">
              <ClipboardCheck size={20} strokeWidth={1.75} />
            </span>
            <textarea
              id={findingsSheetId}
              className="visit-textarea"
              placeholder={t.visits.fields.findingsPlaceholder}
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
              disabled={isCompleting}
              aria-invalid={Boolean(findingsSheetErr) || undefined}
              required
            />
          </div>
          {findingsSheetErr ? (
            <span className="ui-field__error" role="alert">
              {findingsSheetErr}
            </span>
          ) : null}
        </div>

        <div className="ui-field">
          <label htmlFor={actionsTakenSheetId} className="ui-field__label">
            {t.visits.fields.actionsTaken}
          </label>
          <div
            className={`visit-textarea-wrapper ${actionsSheetErr ? 'visit-textarea-wrapper--error' : ''}`.trim()}
          >
            <span className="visit-textarea__icon" aria-hidden="true">
              <Wrench size={20} strokeWidth={1.75} />
            </span>
            <textarea
              id={actionsTakenSheetId}
              className="visit-textarea"
              placeholder={t.visits.fields.actionsTakenPlaceholder}
              value={actionsTaken}
              onChange={(e) => setActionsTaken(e.target.value)}
              disabled={isCompleting}
              aria-invalid={Boolean(actionsSheetErr) || undefined}
            />
          </div>
          {actionsSheetErr ? (
            <span className="ui-field__error" role="alert">
              {actionsSheetErr}
            </span>
          ) : null}
        </div>

        <div className="ui-field">
          <label htmlFor={partsUsedSheetId} className="ui-field__label">
            {t.visits.fields.partsUsed}
          </label>
          <div
            className={`visit-textarea-wrapper ${partsSheetErr ? 'visit-textarea-wrapper--error' : ''}`.trim()}
          >
            <span className="visit-textarea__icon" aria-hidden="true">
              <Package size={20} strokeWidth={1.75} />
            </span>
            <textarea
              id={partsUsedSheetId}
              className="visit-textarea"
              placeholder={t.visits.fields.partsUsedPlaceholder}
              value={partsUsed}
              onChange={(e) => setPartsUsed(e.target.value)}
              disabled={isCompleting}
              aria-invalid={Boolean(partsSheetErr) || undefined}
            />
          </div>
          {partsSheetErr ? (
            <span className="ui-field__error" role="alert">
              {partsSheetErr}
            </span>
          ) : null}
        </div>

        <Input
          label={t.visits.fields.customerSignature}
          placeholder={t.visits.fields.customerSignaturePlaceholder}
          value={customerSignature}
          onChange={(e) => setCustomerSignature(e.target.value)}
          leadingIcon={<PenTool size={20} strokeWidth={1.75} />}
          error={signatureSheetErr}
          disabled={isCompleting}
        />
      </BottomSheet>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}

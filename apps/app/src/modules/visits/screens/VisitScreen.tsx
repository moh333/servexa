import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  MapPinCheck,
  RefreshCw,
  Save,
  WifiOff,
} from 'lucide-react';
import {
  Button,
  Spinner,
  formatDateTime,
  formatNumber,
  formatTime,
  interpolate,
  useAuthContext,
  useForegroundPush,
  useLocale,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { PushPrompt } from '../../notifications';
import { queueArrival, queueCompletion, retryOutboxItem, type OutboxItem } from '../../../offline/outbox';
import { useQueuedByVisit } from '../../../offline/useOutbox';
import { PhotoSection } from '../components/PhotoSection';
import { ReportValue, VisitFacts } from '../components/VisitFacts';
import { VisitStateChip } from '../components/VisitStateChip';
import { useReportDraft } from '../hooks/useReportDraft';
import { useVisitRecord } from '../hooks/useVisitData';
import { isOverdue, withQueued } from '../lib/day';
import type { Visit, VisitReport } from '../types';
import '../visits.css';

/**
 * The screen an engineer works from. Before arrival: everything needed to
 * get there and know the history, and one action. On site: the report,
 * saved on the phone as it is typed, and one action. Completed: the record.
 */
export function VisitScreen() {
  const { id } = useParams<{ id: string }>();
  const visitId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, locale, t } = useLocale();
  const tv = t.field.visit;
  const { user } = useAuthContext();
  const { data: visit, loading, error, savedAt, refresh } = useVisitRecord(visitId);
  // A push about this very visit (no toast: the user is looking at it) shows its latest state
  useForegroundPush((push) => {
    if (push.url === `visits/${visitId}`) {
      refresh();
    }
  });
  const { queued, snapshot } = useQueuedByVisit();
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const mine = snapshot.items.filter((item) => item.visitId === visitId);
  const arrival = mine.find((item) => item.kind === 'arrive');
  const completion = mine.find((item) => item.kind === 'complete');

  const day = visit ? withQueued(visit, queued.get(visit.id)) : null;
  const assignedToMe = visit !== null && user !== null && visit.engineer_id === user.id;

  // The status the screen opened with: completing the visit here is the moment to offer notifications
  const [openedWithStatus, setOpenedWithStatus] = useState<string | null>(null);
  if (day && openedWithStatus === null) {
    setOpenedWithStatus(day.status);
  }
  const justCompleted = assignedToMe && day?.status === 'completed' && openedWithStatus !== null && openedWithStatus !== 'completed';

  return (
    <div className="field-screen">
      <header className="field-topbar">
        <button type="button" className="field-icon-button" onClick={() => navigate(-1)} aria-label={tv.back}>
          <BackIcon size={20} strokeWidth={1.75} />
        </button>
        <div className="field-topbar__text">
          <h1 className="field-topbar__title">{visit?.customer?.name ?? tv.title}</h1>
          {visit ? (
            <p className="field-topbar__subtitle">
              {formatDateTime(visit.scheduled_at, locale)} · {visit.type_label}
            </p>
          ) : null}
        </div>
      </header>

      <main className="field-body">
        {!visit && loading ? (
          <div className="field-center">
            <Spinner size="lg" label={t.dashboard.loading} />
          </div>
        ) : !visit || !day ? (
          <div className="field-empty" role="alert">
            <AlertTriangle size={28} strokeWidth={1.75} aria-hidden="true" />
            <p className="field-empty__title">{error && !navigator.onLine ? tv.notCached : (error ?? t.errors.visitLoadFailed)}</p>
            <Button variant="secondary" onClick={refresh} icon={<RefreshCw size={16} strokeWidth={1.75} />}>
              {t.dashboard.retry}
            </Button>
          </div>
        ) : (
          <>
            <div className="field-visit-state">
              <VisitStateChip status={day.status} overdue={isOverdue(visit.scheduled_at)} pending={day.pending} />
              {error && savedAt ? (
                <span className="field-offline-copy">
                  <WifiOff size={14} strokeWidth={1.75} aria-hidden="true" />
                  {interpolate(t.field.today.offlineCopy, { time: formatTime(savedAt, locale) })}
                </span>
              ) : null}
            </div>

            {day.status === 'scheduled' ? (
              <BeforeArrival visit={visit} arrival={arrival} canArrive={assignedToMe} />
            ) : day.status === 'in_progress' ? (
              <OnSite
                visit={visit}
                arrivedAt={day.arrivedAt}
                arrival={arrival}
                completion={completion}
                canWork={assignedToMe}
              />
            ) : (
              <Completed visit={visit} completion={completion} />
            )}
          </>
        )}
      </main>

      <PushPrompt trigger={justCompleted} />
      <AppNav active="home" />
    </div>
  );
}

function RefusedNotice({ text, onRetry, retryLabel }: { text: string; onRetry: () => void; retryLabel: string }) {
  return (
    <div className="field-alert field-alert--error" role="alert">
      <AlertTriangle size={18} strokeWidth={1.75} aria-hidden="true" />
      <span className="field-alert__text">{text}</span>
      <button type="button" className="field-alert__action" onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  );
}

function BeforeArrival({ visit, arrival, canArrive }: { visit: Visit; arrival: OutboxItem | undefined; canArrive: boolean }) {
  const { t } = useLocale();
  const tv = t.field.visit;
  const [busy, setBusy] = useState<boolean>(false);

  return (
    <>
      {arrival?.state === 'rejected' ? (
        <RefusedNotice
          text={interpolate(tv.rejectedArrival, { message: arrival.error ?? '' })}
          retryLabel={tv.resend}
          onRetry={() => void retryOutboxItem(arrival.seq)}
        />
      ) : null}

      <VisitFacts visit={visit} />

      {canArrive && arrival?.state !== 'rejected' ? (
        <div className="field-cta">
          <Button
            variant="primary"
            className="field-cta__button"
            loading={busy}
            icon={<MapPinCheck size={22} strokeWidth={1.75} />}
            onClick={() => {
              setBusy(true);
              void queueArrival(visit.id).finally(() => setBusy(false));
            }}
          >
            {tv.confirmArrival}
          </Button>
        </div>
      ) : null}
    </>
  );
}

function OnSite({
  visit,
  arrivedAt,
  arrival,
  completion,
  canWork,
}: {
  visit: Visit;
  arrivedAt: string | null;
  arrival: OutboxItem | undefined;
  completion: OutboxItem | undefined;
  canWork: boolean;
}) {
  const { locale, t } = useLocale();
  const tv = t.field.visit;
  const tf = t.visits.fields;
  const { report, setField, ready, savedAt } = useReportDraft(visit);
  const [findingsError, setFindingsError] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  const handleFinish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!report.findings.trim()) {
      setFindingsError(tv.findingsRequired);
      document.getElementById('field-findings')?.focus();
      return;
    }
    setFindingsError(null);
    setBusy(true);
    try {
      if (completion?.state === 'rejected') {
        // Resend with the report as corrected
        await retryOutboxItem(completion.seq, report);
      } else {
        await queueCompletion(visit.id, report);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {arrivedAt ? (
        <p className="field-arrived">
          <MapPinCheck size={18} strokeWidth={1.75} aria-hidden="true" />
          {interpolate(tv.arrivedAt, { time: formatTime(arrivedAt, locale) })}
        </p>
      ) : null}
      {arrival?.state === 'pending' ? (
        <div className="field-alert field-alert--pending" role="status">
          <CloudUpload size={18} strokeWidth={1.75} aria-hidden="true" />
          <span className="field-alert__text">{tv.pendingArrival}</span>
        </div>
      ) : null}
      {completion?.state === 'rejected' ? (
        <div className="field-alert field-alert--error" role="alert">
          <AlertTriangle size={18} strokeWidth={1.75} aria-hidden="true" />
          <span className="field-alert__text">{interpolate(tv.rejectedReport, { message: completion.error ?? '' })}</span>
        </div>
      ) : null}

      {canWork ? (
        <form className="field-card field-report" onSubmit={(event) => void handleFinish(event)} noValidate>
          <h2 className="field-card__title">{tv.report}</h2>
          <label className="field-input">
            <span className="field-input__label">
              {tf.findings} <span aria-hidden="true">*</span>
            </span>
            <textarea
              id="field-findings"
              rows={4}
              value={report.findings}
              placeholder={tf.findingsPlaceholder}
              disabled={!ready}
              required
              aria-invalid={findingsError ? true : undefined}
              onChange={(event) => {
                setField('findings', event.target.value);
                if (findingsError && event.target.value.trim()) {
                  setFindingsError(null);
                }
              }}
              dir="auto"
            />
            {findingsError ? <span className="field-input__error">{findingsError}</span> : null}
          </label>
          <label className="field-input">
            <span className="field-input__label">{tf.actionsTaken}</span>
            <textarea
              rows={3}
              value={report.actions_taken}
              placeholder={tf.actionsTakenPlaceholder}
              disabled={!ready}
              onChange={(event) => setField('actions_taken', event.target.value)}
              dir="auto"
            />
          </label>
          <label className="field-input">
            <span className="field-input__label">{tf.partsUsed}</span>
            <textarea
              rows={2}
              value={report.parts_used}
              placeholder={tf.partsUsedPlaceholder}
              disabled={!ready}
              onChange={(event) => setField('parts_used', event.target.value)}
              dir="auto"
            />
          </label>
          <label className="field-input">
            <span className="field-input__label">{tf.customerSignature}</span>
            <input
              type="text"
              value={report.customer_signature}
              placeholder={tf.customerSignaturePlaceholder}
              disabled={!ready}
              maxLength={255}
              onChange={(event) => setField('customer_signature', event.target.value)}
              dir="auto"
            />
          </label>
          {savedAt ? (
            <p className="field-draft-saved">
              <Save size={14} strokeWidth={1.75} aria-hidden="true" />
              {tv.draftSaved}
            </p>
          ) : null}

          <PhotoSection visitId={visit.id} editable />

          <div className="field-cta">
            <Button
              type="submit"
              variant="primary"
              className="field-cta__button"
              loading={busy}
              disabled={!ready}
              icon={<CheckCircle2 size={22} strokeWidth={1.75} />}
            >
              {completion?.state === 'rejected' ? tv.resend : tv.finish}
            </Button>
          </div>
        </form>
      ) : (
        <>
          <VisitFacts visit={visit} />
          <PhotoSection visitId={visit.id} editable={false} />
        </>
      )}
    </>
  );
}

function Completed({ visit, completion }: { visit: Visit; completion: OutboxItem | undefined }) {
  const { locale, t } = useLocale();
  const tv = t.field.visit;
  const tf = t.visits.fields;
  const waiting = completion?.state === 'pending';
  // Until the server has it, the record is the report as sent from the phone
  const report: VisitReport | null = waiting && completion?.report ? completion.report : null;
  const value = (field: keyof VisitReport) => (report ? report[field] : visit[field]);
  const completedAt = waiting ? completion?.completedAt ?? null : visit.completed_at;

  return (
    <>
      {waiting ? (
        <div className="field-alert field-alert--pending" role="status">
          <CloudUpload size={18} strokeWidth={1.75} aria-hidden="true" />
          <span className="field-alert__text">{tv.pendingReport}</span>
        </div>
      ) : null}

      <section className="field-card" aria-label={tv.report}>
        <h2 className="field-card__title">{tv.report}</h2>
        {completedAt ? (
          <p className="field-muted">
            {interpolate(tv.completedAt, { time: formatTime(completedAt, locale) })}
            {!waiting && visit.duration_minutes != null
              ? ` · ${interpolate(tv.duration, { minutes: formatNumber(visit.duration_minutes, locale) })}`
              : ''}
          </p>
        ) : null}
        <ReportValue label={tf.findings} value={value('findings')} />
        <ReportValue label={tf.actionsTaken} value={value('actions_taken')} />
        <ReportValue label={tf.partsUsed} value={value('parts_used')} />
        <ReportValue label={tf.customerSignature} value={value('customer_signature')} />
      </section>

      <PhotoSection visitId={visit.id} editable={false} />
      <VisitFacts visit={visit} />
    </>
  );
}

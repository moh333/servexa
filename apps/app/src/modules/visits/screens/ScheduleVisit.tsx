import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, CalendarPlus } from 'lucide-react';
import {
  Button,
  DateTimePicker,
  apiError,
  localDateTimeToIso,
  useAuthContext,
  useLocale,
  useRole,
  type ParsedApiError,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { createVisit, listEngineerOptions, type EngineerOption } from '../api/visits.api';
import type { VisitType } from '../types';
import '../visits.css';

const VISIT_TYPES: readonly VisitType[] = ['preventive', 'corrective', 'installation', 'warranty_followup'];

/**
 * Scheduling a visit on a device: there only for users whose role holds
 * schedule_visits (a senior engineer, say). Without it the screen and the
 * button that leads here do not exist.
 */
export function ScheduleVisit() {
  const { can } = useRole();
  const { id } = useParams<{ id: string }>();
  const deviceId = Number(id);

  if (!can('schedule_visits') || !deviceId) {
    return <Navigate to={deviceId ? `/devices/${deviceId}` : '/devices'} replace />;
  }
  return <ScheduleVisitForm deviceId={deviceId} />;
}

function ScheduleVisitForm({ deviceId }: { deviceId: number }) {
  const { dir, t } = useLocale();
  const ts = t.field.schedule;
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const [engineers, setEngineers] = useState<EngineerOption[]>(() => (user ? [{ id: user.id, name: user.name }] : []));
  const [engineerId, setEngineerId] = useState<number | null>(user?.id ?? null);
  const [type, setType] = useState<VisitType>('preventive');
  const [when, setWhen] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<ParsedApiError | null>(null);
  const [whenError, setWhenError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listEngineerOptions()
      .then((options) => {
        if (active && options.length > 0) {
          setEngineers(options);
          setEngineerId((current) => (current && options.some((option) => option.id === current) ? current : options[0].id));
        }
      })
      .catch(() => {
        // Assigning to oneself still works
      });
    return () => {
      active = false;
    };
  }, []);

  const fieldError = (key: string) => error?.errors?.[key]?.join(' ');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!when) {
      setWhenError(ts.when);
      return;
    }
    setWhenError(null);
    setSaving(true);
    setError(null);
    try {
      const visit = await createVisit({
        device_id: deviceId,
        engineer_id: engineerId ?? user?.id ?? 0,
        type,
        title: title.trim() ? title.trim() : null,
        notes: notes.trim() ? notes.trim() : null,
        scheduled_at: localDateTimeToIso(when),
      });
      navigate(`/visits/${visit.id}`, { replace: true });
    } catch (err: unknown) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="field-screen">
      <header className="field-topbar">
        <button type="button" className="field-icon-button" onClick={() => navigate(-1)} aria-label={ts.cancel}>
          <BackIcon size={20} strokeWidth={1.75} />
        </button>
        <div className="field-topbar__text">
          <h1 className="field-topbar__title">{ts.title}</h1>
        </div>
      </header>

      <main className="field-body">
        <form className="field-card field-report" onSubmit={(event) => void handleSubmit(event)} noValidate>
          {error && Object.keys(error.errors ?? {}).length === 0 ? (
            <div className="field-alert field-alert--error" role="alert">
              <AlertTriangle size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className="field-alert__text">{error.message}</span>
            </div>
          ) : null}

          <label className="field-input">
            <span className="field-input__label">{ts.engineer}</span>
            <select value={engineerId ?? ''} onChange={(event) => setEngineerId(Number(event.target.value))} disabled={saving}>
              {engineers.map((engineer) => (
                <option key={engineer.id} value={engineer.id}>
                  {engineer.name}
                </option>
              ))}
            </select>
            {fieldError('engineer_id') ? <span className="field-input__error">{fieldError('engineer_id')}</span> : null}
          </label>

          <label className="field-input">
            <span className="field-input__label">{ts.type}</span>
            <select value={type} onChange={(event) => setType(event.target.value as VisitType)} disabled={saving}>
              {VISIT_TYPES.map((value) => (
                <option key={value} value={value}>
                  {t.visits.types[value]}
                </option>
              ))}
            </select>
          </label>

          <DateTimePicker
            label={ts.scheduledAt}
            value={when}
            onChange={setWhen}
            dateLabel={ts.date}
            timeLabel={ts.time}
            error={whenError ?? fieldError('scheduled_at')}
            required
            disabled={saving}
            minuteStep={15}
          />

          <label className="field-input">
            <span className="field-input__label">{ts.visitTitle}</span>
            <input type="text" value={title} maxLength={255} onChange={(event) => setTitle(event.target.value)} disabled={saving} dir="auto" />
          </label>

          <label className="field-input">
            <span className="field-input__label">{ts.notes}</span>
            <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} disabled={saving} dir="auto" />
          </label>

          <div className="field-cta">
            <Button type="submit" variant="primary" className="field-cta__button" loading={saving} icon={<CalendarPlus size={20} strokeWidth={1.75} />}>
              {saving ? ts.saving : ts.save}
            </Button>
          </div>
        </form>
      </main>

      <AppNav active="devices" />
    </div>
  );
}

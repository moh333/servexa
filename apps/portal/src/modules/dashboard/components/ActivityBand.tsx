import { Card, formatNumber, interpolate, useLocale } from '@servexa/shared';
import { formatDuration } from '../../visits/utils';
import type { DashboardActivity, TrendWeek } from '../types';
import { Figure } from './Figure';
import { TrendChart } from './TrendChart';

interface ActivityBandProps {
  activity: DashboardActivity;
  weeks: readonly TrendWeek[];
}

export function ActivityBand({ activity, weeks }: ActivityBandProps) {
  const { locale, t } = useLocale();
  const td = t.portal.dashboard;
  const ta = td.activity;
  const n = (value: number) => formatNumber(value, locale);
  const percent = (value: number | null) =>
    value === null ? td.notAvailable : interpolate(td.percent, { n: n(value) });
  const empty = activity.visits_last_30_days === 0;

  return (
    <section className="portal-dash-band" aria-labelledby="dash-activity-title">
      <div className="portal-dash-band__head">
        <h2 id="dash-activity-title" className="portal-dash-band__title">
          {ta.title}
        </h2>
        <span className="portal-dash-band__subtitle">{ta.subtitle}</span>
      </div>

      <div className="portal-activity-layout">
        <Card className="portal-activity-chart">
          <h3 className="portal-dash-card-title">{td.trend.title}</h3>
          <p className="portal-dash-card-subtitle">{td.trend.subtitle}</p>
          <TrendChart weeks={weeks} />
        </Card>

        <div className="portal-activity-figures">
          <Figure
            label={ta.visits}
            value={n(activity.visits_last_30_days)}
            tone={empty ? 'muted' : 'default'}
            hint={
              empty
                ? undefined
                : interpolate(ta.completedOf, { completed: n(activity.visits_completed_last_30_days) })
            }
          />
          <Figure
            label={ta.completionRate}
            value={percent(activity.completion_rate)}
            tone={activity.completion_rate === null ? 'muted' : 'default'}
            hint={ta.completionHint}
          />
          <Figure
            label={ta.avgDuration}
            value={formatDuration(activity.avg_duration_minutes, t.portal.visits, locale) ?? td.notAvailable}
            tone={activity.avg_duration_minutes === null ? 'muted' : 'default'}
            hint={ta.avgDurationHint}
          />
          <Figure
            label={ta.correctiveRatio}
            value={percent(activity.corrective_ratio)}
            tone={activity.corrective_ratio === null ? 'muted' : 'default'}
            hint={ta.correctiveHint}
          />
          {empty ? <p className="portal-dash-empty-line">{ta.emptyHint}</p> : null}
        </div>
      </div>
    </section>
  );
}

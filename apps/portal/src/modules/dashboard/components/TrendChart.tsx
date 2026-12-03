import { useId, useState } from 'react';
import {
  formatNumber,
  interpolate,
  localeTag,
  parseLocalDateKey,
  useLocale,
} from '@servexa/shared';
import type { TrendWeek } from '../types';

const WIDTH = 640;
const HEIGHT = 240;
const PAD_TOP = 14;
const PAD_BOTTOM = 30;
const AXIS_SIDE = 36;
const OTHER_SIDE = 8;
/** Surface gap between stacked segments. */
const SEGMENT_GAP = 2;
const CORNER = 4;

/** A round step (1, 2 or 5 × 10^k, never below 1) giving about four gridlines. */
function niceScale(max: number): { top: number; step: number } {
  if (max <= 0) {
    return { top: 4, step: 1 };
  }
  const raw = max / 4;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(
    1,
    [1, 2, 5, 10].map((m) => m * magnitude).find((candidate) => candidate >= raw) ?? raw,
  );
  return { top: Math.ceil(max / step) * step, step };
}

/** A bar segment whose top corners are rounded; the bottom sits square on the baseline. */
function roundedTopPath(x: number, y: number, w: number, h: number, r: number): string {
  const radius = Math.max(0, Math.min(r, h, w / 2));
  return [
    `M${x},${y + h}`,
    `L${x},${y + radius}`,
    `Q${x},${y} ${x + radius},${y}`,
    `L${x + w - radius},${y}`,
    `Q${x + w},${y} ${x + w},${y + radius}`,
    `L${x + w},${y + h}`,
    'Z',
  ].join(' ');
}

interface TrendChartProps {
  weeks: readonly TrendWeek[];
}

/**
 * Stacked weekly bars, preventive under corrective. Built from SVG by hand:
 * twelve bars in two series need no charting library.
 */
export function TrendChart({ weeks }: TrendChartProps) {
  const { locale, dir, t } = useLocale();
  const tt = t.portal.dashboard.trend;
  const titleId = useId();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const rtl = dir === 'rtl';
  const padLeft = rtl ? OTHER_SIDE : AXIS_SIDE;
  const padRight = rtl ? AXIS_SIDE : OTHER_SIDE;
  const plotWidth = WIDTH - padLeft - padRight;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const slot = plotWidth / Math.max(weeks.length, 1);
  const barWidth = Math.min(30, slot * 0.58);

  const totals = weeks.map((week) => week.preventive + week.corrective);
  const { top, step } = niceScale(Math.max(0, ...totals));
  const y = (value: number) => PAD_TOP + plotHeight * (1 - value / top);
  // Time reads in the page direction: oldest week at the inline start
  const centerX = (index: number) =>
    padLeft + slot * ((rtl ? weeks.length - 1 - index : index) + 0.5);

  const ticks: number[] = [];
  for (let value = 0; value <= top; value += step) {
    ticks.push(value);
  }

  const n = (value: number) => formatNumber(value, locale);
  const weekFormatter = new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'short',
  });
  const weekLabel = (week: TrendWeek) => weekFormatter.format(parseLocalDateKey(week.week_start));
  const isEmpty = totals.every((total) => total === 0);
  const otherTotal = weeks.reduce((sum, week) => sum + week.other, 0);
  const active = activeIndex !== null ? weeks[activeIndex] : undefined;

  return (
    <div className="portal-trend">
      <ul className="portal-trend__legend">
        <li>
          <span className="portal-trend__swatch portal-trend__swatch--preventive" aria-hidden="true" />
          {tt.preventive}
        </li>
        <li>
          <span className="portal-trend__swatch portal-trend__swatch--corrective" aria-hidden="true" />
          {tt.corrective}
        </li>
      </ul>

      <div className="portal-trend__plot">
        <svg
          className="portal-trend__svg"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="group"
          aria-labelledby={titleId}
        >
          <title id={titleId}>{tt.chartLabel}</title>

          {ticks.map((value) => (
            <g key={value} aria-hidden="true">
              <line
                className={value === 0 ? 'portal-trend__baseline' : 'portal-trend__grid'}
                x1={padLeft}
                x2={WIDTH - padRight}
                y1={y(value)}
                y2={y(value)}
              />
              <text
                className="portal-trend__axis"
                x={rtl ? WIDTH - padRight + 8 : padLeft - 8}
                y={y(value)}
                textAnchor={rtl ? 'start' : 'end'}
                dominantBaseline="middle"
              >
                {n(value)}
              </text>
            </g>
          ))}

          {weeks.map((week, index) => {
            const cx = centerX(index);
            const x = cx - barWidth / 2;
            const preventiveTop = y(week.preventive);
            const stackTop = y(week.preventive + week.corrective);
            const baseline = y(0);
            const hasPreventive = week.preventive > 0;
            const hasCorrective = week.corrective > 0;
            // Label every other week, always including the latest
            const labelled = (weeks.length - 1 - index) % 2 === 0;

            return (
              <g
                key={week.week_start}
                className="portal-trend__bar"
                tabIndex={0}
                role="img"
                aria-label={interpolate(tt.barLabel, {
                  week: weekLabel(week),
                  preventive: n(week.preventive),
                  corrective: n(week.corrective),
                })}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex((current) => (current === index ? null : current))}
                onFocus={() => {
                  setActiveIndex(index);
                  setFocusedIndex(index);
                }}
                onBlur={() => {
                  setActiveIndex(null);
                  setFocusedIndex(null);
                }}
              >
                {/* Hit target: the whole column, wider than the bar */}
                <rect
                  className="portal-trend__hit"
                  x={cx - slot / 2}
                  y={PAD_TOP}
                  width={slot}
                  height={plotHeight}
                />
                {hasPreventive ? (
                  hasCorrective ? (
                    <rect
                      className="portal-trend__segment portal-trend__segment--preventive"
                      x={x}
                      y={preventiveTop}
                      width={barWidth}
                      height={baseline - preventiveTop}
                    />
                  ) : (
                    <path
                      className="portal-trend__segment portal-trend__segment--preventive"
                      d={roundedTopPath(x, preventiveTop, barWidth, baseline - preventiveTop, CORNER)}
                    />
                  )
                ) : null}
                {hasCorrective ? (
                  <path
                    className="portal-trend__segment portal-trend__segment--corrective"
                    d={roundedTopPath(
                      x,
                      stackTop,
                      barWidth,
                      Math.max(1, preventiveTop - stackTop - (hasPreventive ? SEGMENT_GAP : 0)),
                      CORNER,
                    )}
                  />
                ) : null}
                {focusedIndex === index ? (
                  <rect
                    className="portal-trend__focus"
                    x={cx - slot / 2 + 2}
                    y={PAD_TOP}
                    width={slot - 4}
                    height={plotHeight}
                    rx={6}
                  />
                ) : null}
                {labelled ? (
                  <text
                    className="portal-trend__axis"
                    x={cx}
                    y={HEIGHT - 10}
                    textAnchor="middle"
                    aria-hidden="true"
                  >
                    {weekLabel(week)}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>

        {active && activeIndex !== null ? (
          <div
            className="portal-trend__tooltip"
            style={{ left: `${(centerX(activeIndex) / WIDTH) * 100}%` }}
            aria-hidden="true"
          >
            <strong>{weekLabel(active)}</strong>
            <span>
              <span className="portal-trend__swatch portal-trend__swatch--preventive" />
              {tt.preventive}: {n(active.preventive)}
            </span>
            <span>
              <span className="portal-trend__swatch portal-trend__swatch--corrective" />
              {tt.corrective}: {n(active.corrective)}
            </span>
          </div>
        ) : null}

        {isEmpty ? <p className="portal-trend__empty">{tt.empty}</p> : null}
      </div>

      {otherTotal > 0 ? (
        <p className="portal-dash-note">{interpolate(tt.otherNote, { n: n(otherTotal) })}</p>
      ) : null}

      <details className="portal-trend__table">
        <summary>{tt.showTable}</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{tt.week}</th>
              <th scope="col">{tt.preventive}</th>
              <th scope="col">{tt.corrective}</th>
              <th scope="col">{tt.total}</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week.week_start}>
                <th scope="row">{weekLabel(week)}</th>
                <td>{n(week.preventive)}</td>
                <td>{n(week.corrective)}</td>
                <td>{n(week.preventive + week.corrective)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

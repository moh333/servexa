import { useId, useMemo, useState } from 'react';
import { Globe2, Search } from 'lucide-react';
import { Input, Select, interpolate, useLocale } from '@servexa/shared';
import type { TimezoneOption } from '../types';
import { formatTimeIn, formatUtcOffset } from '../utils';

const REGIONS = [
  'Africa',
  'America',
  'Antarctica',
  'Arctic',
  'Asia',
  'Atlantic',
  'Australia',
  'Europe',
  'Indian',
  'Pacific',
] as const;

type Region = (typeof REGIONS)[number] | 'Other';

function regionOf(id: string): Region {
  const prefix = id.split('/')[0];
  return (REGIONS as readonly string[]).includes(prefix) ? (prefix as Region) : 'Other';
}

/** "America/Argentina/Buenos_Aires" -> "Argentina / Buenos Aires" within its region. */
function placeOf(id: string): string {
  const parts = id.split('/');
  const place = regionOf(id) === 'Other' ? parts : parts.slice(1);
  return place.join(' / ').replace(/_/g, ' ');
}

export interface TimezoneSelectProps {
  value: string;
  onChange: (timezone: string) => void;
  options: readonly TimezoneOption[] | null;
  loadError: string | null;
  error?: string;
  disabled?: boolean;
}

/**
 * IANA timezones grouped by region with their current offset, filtered by a
 * search box. The selected zone always stays in the list.
 */
export function TimezoneSelect({
  value,
  onChange,
  options,
  loadError,
  error,
  disabled = false,
}: TimezoneSelectProps) {
  const { locale, t } = useLocale();
  const tr = t.portal.settings.regional;
  const selectId = useId();
  const [query, setQuery] = useState<string>('');
  const [now] = useState<Date>(() => new Date());

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase().replace(/_/g, ' ');
    const list = options ?? [{ id: value, offset_minutes: 0 }];
    const byRegion = new Map<Region, TimezoneOption[]>();

    for (const option of list) {
      const haystack = option.id.toLowerCase().replace(/_/g, ' ');
      if (needle && option.id !== value && !haystack.includes(needle)) {
        continue;
      }
      const region = regionOf(option.id);
      byRegion.set(region, [...(byRegion.get(region) ?? []), option]);
    }

    return [...REGIONS, 'Other' as const]
      .filter((region) => byRegion.has(region))
      .map((region) => ({ region, options: byRegion.get(region) ?? [] }));
  }, [options, query, value]);

  const matchCount = groups.reduce(
    (sum, group) => sum + group.options.filter((option) => option.id !== value).length,
    0,
  );

  const label = (option: TimezoneOption): string =>
    options
      ? interpolate(tr.timezoneOption, {
          zone: placeOf(option.id),
          offset: interpolate(tr.utc, { offset: formatUtcOffset(option.offset_minutes, locale) }),
        })
      : placeOf(option.id);

  const timeThere = formatTimeIn(value, now, locale);
  const helper = [
    tr.timezoneHint,
    timeThere ? interpolate(tr.currentTime, { time: timeThere }) : null,
    query.trim() && matchCount === 0 ? tr.timezoneNoMatch : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="portal-settings-timezone">
      <Input
        type="search"
        aria-label={tr.timezoneSearch}
        aria-controls={selectId}
        placeholder={tr.timezoneSearch}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        leadingIcon={<Search size={18} strokeWidth={1.75} />}
        disabled={disabled || !options}
      />
      <Select
        id={selectId}
        label={tr.timezone}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        leadingIcon={<Globe2 size={18} strokeWidth={1.75} />}
        helperText={loadError ?? helper}
        error={error}
        disabled={disabled}
      >
        {groups.map((group) => (
          <optgroup key={group.region} label={tr.regions[group.region]}>
            {group.options.map((option) => (
              <option key={option.id} value={option.id}>
                {label(option)}
              </option>
            ))}
          </optgroup>
        ))}
      </Select>
    </div>
  );
}

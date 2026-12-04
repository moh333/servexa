import type { DeviceWarrantyFilter, DeviceWarrantySummary } from '../devices';

/** The worklist's four segments; together they cover every device once. */
export type WarrantySegment = Extract<
  DeviceWarrantyFilter,
  'expired' | 'expiring' | 'active' | 'uncontracted'
>;

export const WARRANTY_SEGMENTS: readonly WarrantySegment[] = [
  'expired',
  'expiring',
  'active',
  'uncontracted',
];

export const DEFAULT_SEGMENT: WarrantySegment = 'expiring';

/** The summary count that matches each segment's list. */
export function segmentCount(
  summary: DeviceWarrantySummary,
  segment: WarrantySegment,
): number {
  switch (segment) {
    case 'expired':
      return summary.expired;
    case 'expiring':
      return summary.expiring_30;
    case 'active':
      return summary.active;
    case 'uncontracted':
      return summary.without_contract;
  }
}

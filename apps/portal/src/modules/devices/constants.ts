import type { DeviceCategoryValue, DeviceStatusValue } from './types';

export const DEVICE_CATEGORIES: readonly DeviceCategoryValue[] = [
  'ct_scan',
  'ultrasound',
  'xray',
  'mri',
  'other',
];

export const DEVICE_STATUSES: readonly DeviceStatusValue[] = [
  'active',
  'under_maintenance',
  'retired',
];

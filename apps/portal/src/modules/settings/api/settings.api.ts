import { client } from '@servexa/shared';
import type {
  TenantSettings,
  TenantSettingsPayload,
  TenantSettingsResponse,
  TimezoneOption,
} from '../types';

export async function getSettings(): Promise<TenantSettings> {
  const response = await client.get<TenantSettingsResponse>('/settings');
  return response.data.data;
}

export async function updateSettings(
  payload: TenantSettingsPayload,
): Promise<TenantSettings> {
  const response = await client.put<TenantSettingsResponse>('/settings', payload);
  return response.data.data;
}

/** Every timezone the API accepts, with its current offset. */
export async function getTimezones(): Promise<TimezoneOption[]> {
  const response = await client.get<{ data: TimezoneOption[] }>('/settings/timezones');
  return response.data.data;
}

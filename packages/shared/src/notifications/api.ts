import { client } from '../lib/client';

export type NotificationType =
  | 'contract_expiring'
  | 'contract_expiring_engineer'
  | 'visit_assigned'
  | 'visit_reminder'
  | 'visit_overdue'
  | 'import_completed';

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  body: string;
  data: {
    visit_id?: number;
    visit_ids?: number[];
    device_id?: number;
    /** contract_expiring_engineer: the devices this engineer last visited. */
    device_ids?: number[];
    contract_id?: number;
    customer_id?: number;
    import_id?: number;
    url?: string;
  };
  /** Relative to the app's base, e.g. "visits/12". Both apps share these paths. */
  url: string | null;
  read_at: string | null;
  created_at: string | null;
}

export interface NotificationPage {
  data: AppNotification[];
  meta: { current_page: number; last_page: number; total: number };
}

export interface NotificationPreference {
  type: NotificationType;
  label: string;
  push_enabled: boolean;
}

export interface PushClientConfig {
  enabled: boolean;
  firebase: {
    apiKey: string;
    projectId: string;
    messagingSenderId: string;
    appId: string;
  } | null;
  vapid_key: string | null;
}

export async function fetchNotifications(page = 1, unreadOnly = false): Promise<NotificationPage> {
  const response = await client.get<NotificationPage>('/notifications', {
    params: { page, ...(unreadOnly ? { unread: 1 } : {}) },
  });
  return response.data;
}

export async function fetchUnreadCount(): Promise<number> {
  const response = await client.get<{ data: { count: number } }>('/notifications/unread-count');
  return response.data.data.count;
}

export async function markNotificationRead(id: number): Promise<AppNotification> {
  const response = await client.post<{ data: AppNotification }>(`/notifications/${id}/read`);
  return response.data.data;
}

export async function markAllNotificationsRead(): Promise<void> {
  await client.post('/notifications/read-all');
}

export async function deleteNotification(id: number): Promise<void> {
  await client.delete(`/notifications/${id}`);
}

export async function fetchNotificationPreferences(): Promise<NotificationPreference[]> {
  const response = await client.get<{ data: NotificationPreference[] }>('/notifications/preferences');
  return response.data.data;
}

export async function updateNotificationPreferences(
  preferences: Array<Pick<NotificationPreference, 'type' | 'push_enabled'>>,
): Promise<NotificationPreference[]> {
  const response = await client.put<{ data: NotificationPreference[] }>('/notifications/preferences', {
    preferences,
  });
  return response.data.data;
}

export async function fetchPushConfig(): Promise<PushClientConfig> {
  const response = await client.get<{ data: PushClientConfig }>('/push/config');
  return response.data.data;
}

export async function registerPushToken(token: string, platform: string): Promise<void> {
  await client.post('/push/tokens', { token, platform });
}

export interface PushTokenStatus {
  /** This browser's token is registered to the signed-in user. */
  this_device: boolean;
  /** Browsers the user receives pushes on, in all. */
  devices: number;
}

export async function fetchPushTokenStatus(token: string | null): Promise<PushTokenStatus> {
  const response = await client.post<{ data: PushTokenStatus }>('/push/tokens/status', { token });
  return response.data.data;
}

export async function unregisterPushToken(token: string): Promise<void> {
  await client.delete('/push/tokens', { data: { token } });
}

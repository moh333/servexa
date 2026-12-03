import { client } from '@servexa/shared';
import type {
  DashboardAttention,
  PortalDashboardData,
  PortalDashboardMeta,
} from '../types';

export async function getPortalDashboard(): Promise<{
  data: PortalDashboardData;
  meta: PortalDashboardMeta;
}> {
  const response = await client.get<{
    data: PortalDashboardData;
    meta: PortalDashboardMeta;
  }>('/dashboard/portal');
  return response.data;
}

export async function getDashboardAttention(): Promise<DashboardAttention> {
  const response = await client.get<{ data: DashboardAttention }>(
    '/dashboard/portal/attention',
  );
  return response.data.data;
}

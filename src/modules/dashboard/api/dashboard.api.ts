import { client } from '../../../shared/lib/client';
import type { DashboardData, DashboardResponse } from '../types';

export async function getDashboard(): Promise<DashboardData> {
  const response = await client.get<DashboardResponse>('/dashboard');
  return response.data.data;
}

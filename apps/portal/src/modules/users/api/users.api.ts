import { client } from '@servexa/shared';
import type {
  PaginatedUsersResponse,
  StaffRoleValue,
  StaffUser,
  StaffUserPayload,
  StaffUserResponse,
} from '../types';

export interface ListUsersParams {
  role?: StaffRoleValue | '';
  is_active?: 'true' | 'false' | '';
  search?: string;
  page?: number;
}

export async function listUsers(
  params: ListUsersParams = {},
): Promise<PaginatedUsersResponse> {
  const query: Record<string, string | number> = {};

  if (params.role) {
    query.role = params.role;
  }
  if (params.is_active === 'true' || params.is_active === 'false') {
    query.is_active = params.is_active;
  }
  if (params.search && params.search.trim()) {
    query.search = params.search.trim();
  }
  if (params.page && params.page > 1) {
    query.page = params.page;
  }

  const response = await client.get<PaginatedUsersResponse>('/users', {
    params: query,
  });

  return response.data;
}

export async function getUser(id: number): Promise<StaffUser> {
  const response = await client.get<StaffUserResponse>(`/users/${id}`);
  return response.data.data;
}

export async function createUser(
  payload: StaffUserPayload,
): Promise<StaffUser> {
  const response = await client.post<StaffUserResponse>('/users', payload);
  return response.data.data;
}

export async function updateUser(
  id: number,
  payload: Partial<StaffUserPayload>,
): Promise<StaffUser> {
  const response = await client.put<StaffUserResponse>(
    `/users/${id}`,
    payload,
  );
  return response.data.data;
}

export async function deleteUser(id: number): Promise<void> {
  await client.delete(`/users/${id}`);
}

export async function activateUser(id: number): Promise<StaffUser> {
  const response = await client.post<StaffUserResponse>(
    `/users/${id}/activate`,
  );
  return response.data.data;
}

export async function deactivateUser(id: number): Promise<StaffUser> {
  const response = await client.post<StaffUserResponse>(
    `/users/${id}/deactivate`,
  );
  return response.data.data;
}

export async function resetUserPassword(id: number): Promise<StaffUser> {
  const response = await client.post<StaffUserResponse>(
    `/users/${id}/reset-password`,
  );
  return response.data.data;
}

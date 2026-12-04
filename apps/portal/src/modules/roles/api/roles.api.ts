import { client } from '@servexa/shared';
import type { AbilityGroup, Role, RolePayload } from '../types';

export async function listRoles(): Promise<Role[]> {
  const response = await client.get<{ data: Role[] }>('/roles');
  return response.data.data;
}

export async function listAbilityGroups(): Promise<AbilityGroup[]> {
  const response = await client.get<{ data: AbilityGroup[] }>('/abilities');
  return response.data.data;
}

export async function createRole(payload: RolePayload): Promise<Role> {
  const response = await client.post<{ data: Role }>('/roles', payload);
  return response.data.data;
}

export async function updateRole(
  id: number,
  payload: Partial<RolePayload>,
): Promise<Role> {
  const response = await client.put<{ data: Role }>(`/roles/${id}`, payload);
  return response.data.data;
}

export async function deleteRole(id: number): Promise<void> {
  await client.delete(`/roles/${id}`);
}

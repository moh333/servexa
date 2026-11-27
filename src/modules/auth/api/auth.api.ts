import { client } from '../../../shared/lib/client';
import type {
  LoginCredentials,
  LoginResponse,
  LogoutResponse,
  MeResponse,
  User,
} from '../types';

export async function loginRequest({
  tenant,
  email,
  password,
}: LoginCredentials): Promise<LoginResponse['data']> {
  const response = await client.post<LoginResponse>(
    '/login',
    {
      email: email.trim(),
      password,
    },
    {
      headers: {
        'X-Tenant': tenant.trim(),
      },
    },
  );

  return response.data.data;
}

export async function meRequest(): Promise<User> {
  const response = await client.get<MeResponse>('/me');
  return response.data.data;
}

export async function logoutRequest(): Promise<void> {
  await client.post<LogoutResponse>('/logout');
}

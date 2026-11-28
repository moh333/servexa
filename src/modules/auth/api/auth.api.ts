import { client } from '../../../shared/lib/client';
import type {
  ChangePasswordPayload,
  ChangePasswordResponse,
  LoginCredentials,
  LoginResponse,
  LogoutResponse,
  MeResponse,
  UpdateProfilePayload,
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

export async function updateProfileRequest(
  payload: UpdateProfilePayload,
): Promise<User> {
  const response = await client.put<MeResponse>('/me', payload);
  return response.data.data;
}

export async function changePasswordRequest(
  payload: ChangePasswordPayload,
): Promise<string> {
  const response = await client.put<ChangePasswordResponse>(
    '/me/password',
    payload,
  );
  return response.data.message ?? '';
}

export async function logoutRequest(): Promise<void> {
  await client.post<LogoutResponse>('/logout');
}

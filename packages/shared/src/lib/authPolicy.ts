/**
 * What an API error means for the session. Kept free of imports so it can be
 * tested on its own.
 *
 * Only a genuine 401 signs the user out. A 403 means signed in but not
 * allowed, and a 400 or 404 is an ordinary failure, unless the API names it
 * as a tenant failure with one of the codes below.
 */
export type AuthErrorEffect = 'sign_out' | 'bad_tenant' | 'none';

/** Sent by the API's tenant middleware; nothing else carries them. */
export const TENANT_ERROR_CODES: readonly string[] = [
  'tenant_header_required',
  'tenant_not_found',
  'tenant_inactive',
];

export function authEffectOf(
  status: number | undefined,
  code: unknown,
): AuthErrorEffect {
  if (typeof code === 'string' && TENANT_ERROR_CODES.includes(code)) {
    return 'bad_tenant';
  }
  if (status === 401) {
    return 'sign_out';
  }
  return 'none';
}

/** Authenticated, but this action or screen is not allowed. */
export function isForbiddenStatus(status: number | undefined): boolean {
  return status === 403;
}

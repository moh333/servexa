/**
 * What a protected route renders. Kept free of imports so it can be tested
 * on its own.
 *
 * A missing ability is never a reason to sign out or show the login screen:
 * the user is told they lack access and keeps their session.
 */
export type GuardOutcome =
  | 'splash'
  | 'session_unverified'
  | 'login'
  | 'portal_denied'
  | 'redirect_home'
  | 'access_denied'
  | 'allow';

export interface GuardInput {
  loading: boolean;
  signedIn: boolean;
  /** The stored session could not be checked, but was not rejected either. */
  sessionCheckFailed: boolean;
  canAccessPortal: boolean;
  hasRequiredAbilities: boolean;
  /** The landing route sends the user to a section they can see instead. */
  redirectWhenDenied: boolean;
}

export function guardOutcome(input: GuardInput): GuardOutcome {
  if (input.loading) {
    return 'splash';
  }
  if (!input.signedIn) {
    return input.sessionCheckFailed ? 'session_unverified' : 'login';
  }
  if (!input.canAccessPortal) {
    return 'portal_denied';
  }
  if (!input.hasRequiredAbilities) {
    return input.redirectWhenDenied ? 'redirect_home' : 'access_denied';
  }
  return 'allow';
}

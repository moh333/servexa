import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guardOutcome, type GuardInput } from '../src/app/guardDecision.ts';

const owner: GuardInput = {
  loading: false,
  signedIn: true,
  sessionCheckFailed: false,
  canAccessPortal: true,
  hasRequiredAbilities: true,
  redirectWhenDenied: false,
};

test('an owner opening /imports stays signed in and sees the page', () => {
  assert.equal(guardOutcome(owner), 'allow');
});

test('a user without the import abilities sees access denied, not login', () => {
  const outcome = guardOutcome({ ...owner, hasRequiredAbilities: false });
  assert.equal(outcome, 'access_denied');
  assert.notEqual(outcome, 'login');
});

test('the landing route redirects a user who cannot see it', () => {
  assert.equal(
    guardOutcome({ ...owner, hasRequiredAbilities: false, redirectWhenDenied: true }),
    'redirect_home',
  );
});

test('a session that could not be checked is not treated as signed out', () => {
  assert.equal(
    guardOutcome({ ...owner, signedIn: false, sessionCheckFailed: true }),
    'session_unverified',
  );
  assert.equal(guardOutcome({ ...owner, signedIn: false }), 'login');
});

test('an account that is not a portal account is refused at login', () => {
  assert.equal(guardOutcome({ ...owner, canAccessPortal: false }), 'portal_denied');
});

test('nothing is decided while the session is loading', () => {
  assert.equal(guardOutcome({ ...owner, loading: true, signedIn: false }), 'splash');
});

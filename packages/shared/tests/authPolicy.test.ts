import assert from 'node:assert/strict';
import { test } from 'node:test';
import { authEffectOf, isForbiddenStatus } from '../src/lib/authPolicy.ts';

test('only a genuine 401 signs the user out', () => {
  assert.equal(authEffectOf(401, undefined), 'sign_out');
});

test('a 403 keeps the session: signed in, not allowed', () => {
  assert.equal(authEffectOf(403, undefined), 'none');
  assert.equal(isForbiddenStatus(403), true);
  assert.equal(isForbiddenStatus(401), false);
});

test('an ordinary 400, 404, 422 or 500 keeps the session', () => {
  for (const status of [400, 404, 422, 429, 500, 503, undefined]) {
    assert.equal(authEffectOf(status, undefined), 'none', `status ${status}`);
  }
  assert.equal(authEffectOf(404, 'something_else'), 'none');
});

test('a tenant failure is recognised by its code, not its status', () => {
  assert.equal(authEffectOf(400, 'tenant_header_required'), 'bad_tenant');
  assert.equal(authEffectOf(404, 'tenant_not_found'), 'bad_tenant');
  assert.equal(authEffectOf(403, 'tenant_inactive'), 'bad_tenant');
});

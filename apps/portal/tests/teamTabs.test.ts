import assert from 'node:assert/strict';
import { test } from 'node:test';
import { legacyTeamRedirect, teamHref, teamTabFrom, withTab } from '../src/modules/team/teamTabs.ts';

test('the tab is read from the address; anything else is the users tab', () => {
  assert.equal(teamTabFrom(new URLSearchParams('tab=roles')), 'roles');
  assert.equal(teamTabFrom(new URLSearchParams('tab=users')), 'users');
  assert.equal(teamTabFrom(new URLSearchParams('')), 'users');
  assert.equal(teamTabFrom(new URLSearchParams('tab=nonsense')), 'users');
});

test('old addresses land on the right tab, keeping the filter they carried', () => {
  assert.equal(legacyTeamRedirect('users', ''), '/settings/team?tab=users');
  assert.equal(legacyTeamRedirect('roles', ''), '/settings/team?tab=roles');
  // A link shared from the roles screen before: /users?role_id=3
  assert.equal(legacyTeamRedirect('users', '?role_id=3'), '/settings/team?tab=users&role_id=3');
  // A stray tab in the old address does not override where it was meant to go
  assert.equal(legacyTeamRedirect('roles', '?tab=users'), '/settings/team?tab=roles');
});

test('a role\'s user count opens the users tab filtered to that role', () => {
  assert.equal(teamHref('users', { role_id: 7 }), '/settings/team?tab=users&role_id=7');
});

test('switching tabs keeps the users tab\'s role filter in the address', () => {
  const onUsers = new URLSearchParams('tab=users&role_id=7');
  const onRoles = withTab(onUsers, 'roles');
  assert.equal(onRoles.get('tab'), 'roles');
  assert.equal(onRoles.get('role_id'), '7');
  assert.equal(withTab(onRoles, 'users').toString(), 'tab=users&role_id=7');
  // The original is left alone, so the history entry it came from is unchanged
  assert.equal(onUsers.get('tab'), 'users');
});

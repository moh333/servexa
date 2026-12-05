import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isTopLevel, parentPath } from '../src/app/headerNav.ts';

test('the four screens of the bottom navigation show the logo; every other screen shows back', () => {
  for (const path of ['/', '/devices', '/devices/', '/warranties', '/more']) {
    assert.equal(isTopLevel(path), true, path);
  }
  for (const path of ['/visits/12', '/devices/4', '/devices/4/schedule', '/contracts/9', '/notifications', '/more/profile', '/more/notifications']) {
    assert.equal(isTopLevel(path), false, path);
  }
});

test('back from a screen opened directly goes one level up, never to a path that is not a screen', () => {
  assert.equal(parentPath('/devices/4/schedule'), '/devices/4');
  assert.equal(parentPath('/devices/4'), '/devices');
  assert.equal(parentPath('/more/password'), '/more');
  assert.equal(parentPath('/more/notifications/'), '/more');
  // Opened from a notification: there is no /visits or /contracts screen
  assert.equal(parentPath('/visits/12'), '/');
  assert.equal(parentPath('/contracts/9'), '/');
  assert.equal(parentPath('/notifications'), '/');
});

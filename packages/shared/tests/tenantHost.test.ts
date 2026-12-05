import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { tenantFromHost } from '../src/lib/tenantHost.ts';
import { configureStorage, getTenant, getToken, setTenant, setToken, clearToken } from '../src/lib/storage.ts';

class MemoryStorage {
  items = new Map<string, string>();
  getItem(key: string) { return this.items.has(key) ? this.items.get(key)! : null; }
  setItem(key: string, value: string) { this.items.set(key, String(value)); }
  removeItem(key: string) { this.items.delete(key); }
}

let storage: MemoryStorage;
let keyNumber = 0;

/** A page at this hostname, with its own storage (as each origin has). */
function openPage(hostname: string, items: Record<string, string> = {}) {
  storage = new MemoryStorage();
  for (const [key, value] of Object.entries(items)) {
    storage.setItem(key, value);
  }
  Object.assign(globalThis, { localStorage: storage, window: { location: { hostname } } });
}

/** Fresh key names per test, as a fresh page load would have. */
function freshKeys() {
  keyNumber += 1;
  const tokenKey = `token_${keyNumber}`;
  const tenantKey = `tenant_${keyNumber}`;
  configureStorage({ tokenKey, tenantKey });
  return { tokenKey, tenantKey };
}

beforeEach(() => openPage('localhost'));

test('a customer subdomain is its tenant', () => {
  assert.equal(tenantFromHost('cmc.servexa.site'), 'cmc');
  assert.equal(tenantFromHost('CMC.Servexa.Site'), 'cmc');
  assert.equal(tenantFromHost('cmc.servexa.test'), 'cmc', 'development domain too');
});

test('the apex, reserved names, other hosts and deeper names are no tenant', () => {
  for (const host of ['servexa.site', 'www.servexa.site', 'api.servexa.site', 'mail.servexa.site', 'ftp.servexa.site', 'cpanel.servexa.site', 'webmail.servexa.site', 'localhost', 'servexa.test', 'api.servexa.test', '127.0.0.1', 'a.b.servexa.site', 'cmc.servexa.site.evil.com', 'evilservexa.site', 'moh333.github.io']) {
    assert.equal(tenantFromHost(host), null, host);
  }
});

test('cmc.servexa.site resolves to cmc with nothing stored', () => {
  openPage('cmc.servexa.site');
  freshKeys();
  assert.equal(getTenant(), 'cmc');
});

test('a stored tenant is ignored when a subdomain is present, and used when not', () => {
  const { tenantKey } = freshKeys();
  openPage('cmc.servexa.site', { [tenantKey]: 'alpha' });
  assert.equal(getTenant(), 'cmc');
  openPage('servexa.site', { [tenantKey]: 'alpha' });
  assert.equal(getTenant(), 'alpha');
});

test("a token stored for one tenant is not used on another's subdomain, and is still there on returning", () => {
  freshKeys();
  openPage('cmc.servexa.site');
  setToken('cmc-token');
  const shared = storage;

  // Same storage (as on the apex, or in development), another tenant's subdomain
  Object.assign(globalThis, { window: { location: { hostname: 'alpha.servexa.site' } } });
  assert.equal(getToken(), null, 'no half-signed-in state on alpha');
  setToken('alpha-token');
  clearToken();
  assert.equal(getToken(), null);

  Object.assign(globalThis, { window: { location: { hostname: 'cmc.servexa.site' } } });
  assert.equal(storage, shared);
  assert.equal(getToken(), 'cmc-token', 'back on cmc: still signed in, alpha signing out left it alone');
});

test('on the apex, switching the stored tenant switches the session with it', () => {
  freshKeys();
  openPage('servexa.site');
  setTenant('cmc');
  setToken('cmc-token');
  setTenant('alpha');
  assert.equal(getToken(), null);
  setTenant('cmc');
  assert.equal(getToken(), 'cmc-token');
});

test('an existing unkeyed token is migrated to its tenant rather than discarded', () => {
  const { tokenKey, tenantKey } = freshKeys();
  openPage('servexa.site', { [tokenKey]: 'old-token', [tenantKey]: 'cmc' });

  assert.equal(getToken(), 'old-token', 'still signed in after the update');
  assert.equal(storage.getItem(`${tokenKey}:cmc`), 'old-token');
  assert.equal(storage.getItem(tokenKey), null, 'the bare key is gone');
});

test('an unkeyed token moves under the tenant it was issued for, not the hostname', () => {
  const { tokenKey, tenantKey } = freshKeys();
  openPage('cmc.servexa.site', { [tokenKey]: 'alpha-token', [tenantKey]: 'alpha' });

  assert.equal(getToken(), null, 'not presented to cmc');
  assert.equal(storage.getItem(`${tokenKey}:alpha`), 'alpha-token');
});

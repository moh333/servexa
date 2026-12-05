import axios from 'axios';
import { client } from '../lib/client';

export interface TenantPublic {
  name: string;
}

/**
 * Where the login screen stands with the organization in the hostname:
 * - none: not on a tenant subdomain (the code is typed, or stored)
 * - loading: asked, no answer yet (`name` may hold the last one seen)
 * - found: an active organization, with its name
 * - not_found: unknown or inactive (the API does not say which)
 * - unavailable: offline or refused; the form shows, without a name
 */
export type OrganizationState =
  | { status: 'none'; name: null }
  | { status: 'loading'; name: string | null }
  | { status: 'found'; name: string }
  | { status: 'not_found'; name: null }
  | { status: 'unavailable'; name: string | null };

const NAME_CACHE_PREFIX = 'servexa_org_name:';

/** The name last seen for a code, so an offline login screen still shows it. */
export function cachedOrganizationName(code: string): string | null {
  try {
    return localStorage.getItem(NAME_CACHE_PREFIX + code);
  } catch {
    return null;
  }
}

function cacheOrganizationName(code: string, name: string | null): void {
  try {
    if (name) {
      localStorage.setItem(NAME_CACHE_PREFIX + code, name);
    } else {
      localStorage.removeItem(NAME_CACHE_PREFIX + code);
    }
  } catch {
    // ignore storage errors
  }
}

/** GET /tenants/{code}/public: public, rate limited, the name only. */
export async function lookupOrganization(code: string): Promise<OrganizationState> {
  try {
    const response = await client.get<TenantPublic>(`/tenants/${encodeURIComponent(code)}/public`);
    const name = typeof response.data?.name === 'string' && response.data.name.trim() ? response.data.name.trim() : null;
    if (!name) {
      return { status: 'unavailable', name: cachedOrganizationName(code) };
    }
    cacheOrganizationName(code, name);
    return { status: 'found', name };
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      cacheOrganizationName(code, null);
      return { status: 'not_found', name: null };
    }
    return { status: 'unavailable', name: cachedOrganizationName(code) };
  }
}

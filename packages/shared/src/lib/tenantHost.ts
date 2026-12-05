/**
 * Each customer has a subdomain, `cmc.servexa.site`, serving the same /app
 * and /portal builds: the hostname says which tenant the user belongs to.
 * The API stays at api.servexa.site and never sees the customer's
 * subdomain, so the frontend reads it here and sends it as X-Tenant.
 */

/** Domains whose subdomains are tenants (servexa.test in development). */
export const TENANT_DOMAINS = ['servexa.site', 'servexa.test'] as const;

/** Hosts that are never a tenant: the apexes, and localhost in development. */
export const RESERVED_HOSTNAMES = ['servexa.site', 'servexa.test', 'localhost'] as const;

/** First labels that are never a tenant, under any of TENANT_DOMAINS. */
export const RESERVED_SUBDOMAINS = ['www', 'api', 'mail', 'ftp', 'cpanel', 'webmail'] as const;

/** One DNS label, as CORS_ORIGIN_PATTERN on the API accepts it. */
const TENANT_LABEL = /^[a-z0-9][a-z0-9-]{0,30}$/;

function currentHostname(): string {
  return typeof window === 'undefined' ? '' : window.location.hostname;
}

/**
 * The tenant code in the hostname, `cmc` for `cmc.servexa.site`; null on
 * the apex, a reserved subdomain, a deeper one, or any other host.
 */
export function tenantFromHost(hostname: string = currentHostname()): string | null {
  const host = hostname.toLowerCase().replace(/\.$/, '');

  if ((RESERVED_HOSTNAMES as readonly string[]).includes(host)) {
    return null;
  }

  for (const domain of TENANT_DOMAINS) {
    if (!host.endsWith(`.${domain}`)) {
      continue;
    }
    const label = host.slice(0, -(domain.length + 1));
    if (!TENANT_LABEL.test(label) || (RESERVED_SUBDOMAINS as readonly string[]).includes(label)) {
      return null;
    }
    return label;
  }

  return null;
}

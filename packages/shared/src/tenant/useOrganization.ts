import { useEffect, useState } from 'react';
import { tenantFromHost } from '../lib/tenantHost';
import { cachedOrganizationName, lookupOrganization, type OrganizationState } from './organization';

/**
 * The organization this subdomain belongs to, for the login screen: its
 * name to show, or that there is none behind this address.
 */
export function useOrganization(): { code: string | null; state: OrganizationState } {
  const [code] = useState<string | null>(() => tenantFromHost());
  const [state, setState] = useState<OrganizationState>(() =>
    code ? { status: 'loading', name: cachedOrganizationName(code) } : { status: 'none', name: null },
  );

  useEffect(() => {
    if (!code) {
      return;
    }
    let active = true;
    void lookupOrganization(code).then((next) => {
      if (active) {
        setState(next);
      }
    });
    return () => {
      active = false;
    };
  }, [code]);

  return { code, state };
}

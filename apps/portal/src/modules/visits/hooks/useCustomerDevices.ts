import { useEffect, useState } from 'react';
import { listDevices } from '../../devices/api/devices.api';
import type { Device } from '../../devices/types';

/** Safety cap: 20 pages of 15 devices. */
const MAX_PAGES = 20;

async function loadAllDevices(customerId: number): Promise<Device[]> {
  const collected: Device[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const res = await listDevices({ customer_id: customerId, page });
    collected.push(...res.data);
    if (res.meta.current_page >= res.meta.last_page) {
      break;
    }
  }
  return collected;
}

/**
 * Every device of one customer, for a select. The devices endpoint is
 * paginated, so this walks its pages.
 */
export function useCustomerDevices(customerId: number | ''): {
  devices: Device[];
  loading: boolean;
} {
  const [result, setResult] = useState<{ customerId: number; devices: Device[] } | null>(
    null,
  );

  useEffect(() => {
    if (!customerId) {
      return;
    }

    let active = true;

    loadAllDevices(customerId)
      .then((devices) => {
        if (active) {
          setResult({ customerId, devices });
        }
      })
      .catch(() => {
        if (active) {
          setResult({ customerId, devices: [] });
        }
      });

    return () => {
      active = false;
    };
  }, [customerId]);

  if (!customerId) {
    return { devices: [], loading: false };
  }
  const current = result?.customerId === customerId;
  return { devices: current ? result.devices : [], loading: !current };
}

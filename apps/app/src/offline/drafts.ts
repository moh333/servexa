import type { VisitReport } from '../modules/visits/types';
import { idbDelete, idbGet, idbPut } from './idb';

/**
 * The report as the engineer types it, saved on the phone so a lost
 * connection, a closed tab or a flat battery does not lose it. Removed only
 * once the server has accepted the completed visit.
 */

export interface ReportDraft extends VisitReport {
  savedAt: string;
}

const draftKey = (owner: string, visitId: number) => `${owner}:${visitId}`;

export async function getDraft(owner: string, visitId: number): Promise<ReportDraft | null> {
  try {
    return (await idbGet<ReportDraft>('drafts', draftKey(owner, visitId))) ?? null;
  } catch {
    return null;
  }
}

export async function saveDraft(owner: string, visitId: number, report: VisitReport): Promise<void> {
  await idbPut('drafts', { ...report, savedAt: new Date().toISOString() } satisfies ReportDraft, draftKey(owner, visitId));
}

export async function deleteDraft(owner: string, visitId: number): Promise<void> {
  await idbDelete('drafts', draftKey(owner, visitId));
}

import { client } from '@servexa/shared';
import type {
  ImportAnalysis,
  ImportRecord,
  PaginatedImports,
  RowOverride,
} from '../types';

/** Reads and resolves the sheet. Nothing is written. */
export async function analyzeImport(file: File, periodMonth: string): Promise<ImportAnalysis> {
  const form = new FormData();
  form.append('file', file);
  form.append('period_month', periodMonth);
  const response = await client.post<{ data: ImportAnalysis }>('/imports/analyze', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.data;
}

/** The same analysis with the user's choices applied. */
export async function previewImport(
  analysisId: string,
  overrides: RowOverride[],
): Promise<ImportAnalysis> {
  const response = await client.post<{ data: ImportAnalysis }>('/imports/preview', {
    analysis_id: analysisId,
    overrides,
  });
  return response.data.data;
}

export async function commitImport(
  analysisId: string,
  overrides: RowOverride[],
): Promise<ImportRecord> {
  const response = await client.post<{ data: ImportRecord }>('/imports/commit', {
    analysis_id: analysisId,
    overrides,
  });
  return response.data.data;
}

export async function listImports(page = 1): Promise<PaginatedImports> {
  const response = await client.get<PaginatedImports>('/imports', {
    params: page > 1 ? { page } : {},
  });
  return response.data;
}

export async function getImport(id: number): Promise<ImportRecord> {
  const response = await client.get<{ data: ImportRecord }>(`/imports/${id}`);
  return response.data.data;
}

export async function revertImport(id: number): Promise<ImportRecord> {
  const response = await client.post<{ data: ImportRecord }>(`/imports/${id}/revert`);
  return response.data.data;
}

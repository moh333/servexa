export type CoverageType = 'contract' | 'paid_contract' | 'certificate';

export const COVERAGE_TYPES: readonly CoverageType[] = [
  'contract',
  'paid_contract',
  'certificate',
];

export interface CoverageFields {
  coverage_type: CoverageType;
  coverage_type_label: string;
  certificate_number: string | null;
}

/**
 * The API's coverage label, followed by the certificate number for
 * certificate coverage. Never maps the type to a local string.
 */
export function formatCoverage(coverage: CoverageFields): string {
  if (coverage.coverage_type === 'certificate' && coverage.certificate_number) {
    return `${coverage.coverage_type_label} · ${coverage.certificate_number}`;
  }
  return coverage.coverage_type_label;
}

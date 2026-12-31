export type PprEligibilityDecision = 'eligible' | 'ineligible' | 'uncertain';

export interface PprEligibility {
  decision: PprEligibilityDecision;
  shellCacheable: boolean;
  reason: string;
}

export function isShellCacheable(eligibility: PprEligibility): boolean {
  return eligibility.decision === 'eligible' && eligibility.shellCacheable === true;
}

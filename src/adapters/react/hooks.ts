import { useContext } from 'react';
import { PprContext } from './Ppr';

export interface PprApi {
  enabled: boolean;
  boundaries: string[];
}

export function usePpr(): PprApi {
  const { enabled, boundaries } = useContext(PprContext);
  return {
    enabled,
    boundaries: Array.from(boundaries),
  };
}

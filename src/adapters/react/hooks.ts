import { usePage } from '@inertiajs/react';
import { useContext } from 'react';
import { PprContext } from './Ppr';

export interface PprShellState {
  shellCacheHit: boolean;
  cachedAt?: number;
}

export interface PprApi {
  enabled: boolean;
  boundaries: string[];
  shellState: PprShellState | undefined;
}

export function usePpr(): PprApi {
  const { enabled, boundaries } = useContext(PprContext);
  const { props } = usePage();

  const pprMeta = (props as Record<string, unknown>)['ppr'] as
    | { shellCacheHit?: boolean; cachedAt?: number }
    | undefined;

  return {
    enabled,
    boundaries: Array.from(boundaries),
    shellState: pprMeta
      ? {
          shellCacheHit: pprMeta.shellCacheHit ?? false,
          cachedAt: pprMeta.cachedAt,
        }
      : undefined,
  };
}

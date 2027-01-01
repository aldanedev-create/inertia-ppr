import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createPprConfig, type PprReactConfig } from './config';

interface PprContextValue {
  enabled: boolean;
  boundaries: Set<string>;
  config: PprReactConfig;
  registerBoundary: (name: string) => void;
  unregisterBoundary: (name: string) => void;
}

export const PprContext = createContext<PprContextValue>({
  enabled: true,
  boundaries: new Set(),
  config: createPprConfig(),
  registerBoundary: () => {},
  unregisterBoundary: () => {},
});

export interface PprProps {
  enabled?: boolean;
  config?: PprReactConfig;
  children: ReactNode;
}

export function Ppr({ enabled = true, config = {}, children }: PprProps) {
  const [boundaries, setBoundaries] = useState<Set<string>>(() => new Set());
  const resolvedConfig = useMemo(() => createPprConfig(config), [config]);

  const registerBoundary = useCallback((name: string) => {
    setBoundaries((prev) => {
      if (prev.has(name)) return prev;
      const next = new Set(prev);
      next.add(name);
      return next;
    });
  }, []);

  const unregisterBoundary = useCallback((name: string) => {
    setBoundaries((prev) => {
      if (!prev.has(name)) return prev;
      const next = new Set(prev);
      next.delete(name);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ enabled, boundaries, config: resolvedConfig, registerBoundary, unregisterBoundary }),
    [enabled, boundaries, resolvedConfig, registerBoundary, unregisterBoundary]
  );

  return <PprContext.Provider value={value}>{children}</PprContext.Provider>;
}

export function usePprEnabled(): boolean {
  return useContext(PprContext).enabled;
}

export function usePprBoundaries(): string[] {
  return Array.from(useContext(PprContext).boundaries);
}

export function usePprConfig(): PprReactConfig {
  return useContext(PprContext).config;
}

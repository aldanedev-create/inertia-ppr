import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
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
  const countsRef = useRef<Map<string, number>>(new Map());
  const resolvedConfig = useMemo(() => createPprConfig(config), [config]);

  const registerBoundary = useCallback((name: string) => {
    const c = (countsRef.current.get(name) ?? 0) + 1;
    countsRef.current.set(name, c);
    if (c === 1) {
      setBoundaries((prev) => {
        if (prev.has(name)) return prev;
        const next = new Set(prev);
        next.add(name);
        return next;
      });
    }
  }, []);

  const unregisterBoundary = useCallback((name: string) => {
    const c = (countsRef.current.get(name) ?? 0) - 1;
    if (c <= 0) {
      countsRef.current.delete(name);
      setBoundaries((prev) => {
        if (!prev.has(name)) return prev;
        const next = new Set(prev);
        next.delete(name);
        return next;
      });
    } else {
      countsRef.current.set(name, c);
    }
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

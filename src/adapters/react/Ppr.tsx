import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface PprContextValue {
  enabled: boolean;
  boundaries: Set<string>;
  registerBoundary: (name: string) => void;
  unregisterBoundary: (name: string) => void;
}

export const PprContext = createContext<PprContextValue>({
  enabled: true,
  boundaries: new Set(),
  registerBoundary: () => {},
  unregisterBoundary: () => {},
});

export interface PprProps {
  enabled?: boolean;
  children: ReactNode;
}

export function Ppr({ enabled = true, children }: PprProps) {
  const [boundaries, setBoundaries] = useState<Set<string>>(() => new Set());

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
    () => ({ enabled, boundaries, registerBoundary, unregisterBoundary }),
    [enabled, boundaries, registerBoundary, unregisterBoundary]
  );

  return <PprContext.Provider value={value}>{children}</PprContext.Provider>;
}

export function usePprEnabled(): boolean {
  return useContext(PprContext).enabled;
}

export function usePprBoundaries(): string[] {
  return Array.from(useContext(PprContext).boundaries);
}

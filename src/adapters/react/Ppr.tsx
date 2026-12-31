import { createContext, useContext, type ReactNode } from 'react';

interface PprContextValue {
  enabled: boolean;
}

const PprContext = createContext<PprContextValue>({ enabled: true });

export interface PprProps {
  enabled?: boolean;
  children: ReactNode;
}

export function Ppr({ enabled = true, children }: PprProps) {
  return (
    <PprContext.Provider value={{ enabled }}>
      {children}
    </PprContext.Provider>
  );
}

export function usePprEnabled(): boolean {
  return useContext(PprContext).enabled;
}

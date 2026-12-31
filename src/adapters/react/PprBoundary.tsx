import { Deferred } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { usePprEnabled } from './Ppr';

export interface PprBoundaryProps {
  name: string;
  fallback: ReactNode;
  children: ReactNode;
}

export function PprBoundary({ name, fallback, children }: PprBoundaryProps) {
  const enabled = usePprEnabled();

  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <Deferred data={name} fallback={fallback}>
      {children}
    </Deferred>
  );
}

import { Deferred, usePage } from '@inertiajs/react';
import { useContext, useEffect, type ReactNode } from 'react';
import { PprContext } from './Ppr';

export interface PprBoundaryProps {
  name: string;
  fallback: ReactNode;
  children: ReactNode;
}

export function PprBoundary({ name, fallback, children }: PprBoundaryProps) {
  const { enabled, registerBoundary, unregisterBoundary } = useContext(PprContext);

  useEffect(() => {
    if (!enabled) return;
    registerBoundary(name);
    return () => unregisterBoundary(name);
  }, [name, enabled, registerBoundary, unregisterBoundary]);

  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <Deferred data={name} fallback={fallback}>
      {children}
    </Deferred>
  );
}

export interface PprBoundaryState<T = unknown> {
  name: string;
  status: 'pending' | 'resolved';
  data: T | undefined;
}

export function usePprBoundary<T = unknown>(name: string): PprBoundaryState<T> {
  const { props } = usePage();
  const data = (props as Record<string, unknown>)[name] as T | undefined;
  return {
    name,
    status: data !== undefined ? 'resolved' : 'pending',
    data,
  };
}

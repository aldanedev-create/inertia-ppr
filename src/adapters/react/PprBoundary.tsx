import { Deferred, usePage } from '@inertiajs/react';
import { useContext, useEffect, type ReactNode } from 'react';
import { PprContext } from './Ppr';
import { PprSkeleton } from './PprSkeleton';
import { PprRetry } from './PprRetry';

export interface PprBoundaryProps {
  name: string | string[];
  fallback?: ReactNode;
  rescue?: ReactNode;
  children: ReactNode;
}

export function PprBoundary({ name, fallback, rescue, children }: PprBoundaryProps) {
  const { enabled, registerBoundary, unregisterBoundary, config } = useContext(PprContext);
  const names = Array.isArray(name) ? name : [name];
  const key = names[0] ?? '';
  // Depend on the joined string — arrays from props are new refs every
  // render, which caused the effect to loop (render -> effect -> setState ->
  // render). A string is stable across renders when its contents match.
  const namesKey = names.join(',');

  useEffect(() => {
    if (!enabled) return;
    names.forEach((n) => registerBoundary(n));
    return () => names.forEach((n) => unregisterBoundary(n));
    // `names` is stable because namesKey has the same contents
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [namesKey, enabled, registerBoundary, unregisterBoundary]);

  if (!enabled) {
    return <>{children}</>;
  }

  const boundaryFallback = config.boundaries?.[key]?.fallback ?? 'skeleton';
  const resolvedFallback =
    fallback ?? (boundaryFallback !== 'none' ? <PprSkeleton {...(config.skeleton ?? {})} /> : null);
  const resolvedRescue = rescue ?? <PprRetry name={name} {...(config.rescue ?? {})} />;

  return (
    <Deferred data={name} fallback={resolvedFallback} rescue={resolvedRescue}>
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

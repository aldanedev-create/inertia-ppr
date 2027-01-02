import { Deferred, usePage } from '@inertiajs/react';
import { useContext, useEffect, type ReactNode } from 'react';
import { PprContext } from './Ppr';
import { PprSkeleton } from './PprSkeleton';
import { PprRetry } from './PprRetry';

interface DeferredSlotProps {
  reloading: boolean;
}

export interface PprBoundaryProps {
  name: string | string[];
  fallback?: ReactNode;
  rescue?: ReactNode | ((props: DeferredSlotProps) => ReactNode);
  children: ReactNode | ((props: DeferredSlotProps) => ReactNode);
}

export function PprBoundary({ name, fallback, rescue, children }: PprBoundaryProps) {
  const { enabled, registerBoundary, unregisterBoundary, config } = useContext(PprContext);
  const names = Array.isArray(name) ? name : [name];
  const key = names[0] ?? '';
  const namesKey = names.join(',');

  useEffect(() => {
    if (!enabled) return;
    names.forEach((n) => registerBoundary(n));
    return () => names.forEach((n) => unregisterBoundary(n));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [namesKey, enabled, registerBoundary, unregisterBoundary]);

  if (!enabled) {
    // If children is a render function, call it with reloading:false.
    return <>{typeof children === 'function' ? children({ reloading: false }) : children}</>;
  }

  const boundaryFallback = config.boundaries?.[key]?.fallback ?? 'skeleton';
  const resolvedFallback =
    fallback ?? (boundaryFallback !== 'none' ? <PprSkeleton {...(config.skeleton ?? {})} /> : null);

  // Rescue: if user provided a node or function, pass it through.
  // If not provided, default to a scoped function so PprRetry receives reloading.
  const resolvedRescue: ReactNode | ((scope: DeferredSlotProps) => ReactNode) =
    rescue !== undefined
      ? rescue
      : (scope: DeferredSlotProps) => (
          <PprRetry name={name} reloading={scope.reloading} {...(config.rescue ?? {})} />
        );

  return (
    <Deferred data={name} fallback={resolvedFallback} rescue={resolvedRescue}>
      {children}
    </Deferred>
  );
}

export interface PprBoundaryState<T = unknown> {
  name: string;
  status: 'pending' | 'resolved' | 'rescued';
  data: T | undefined;
}

export function usePprBoundary<T = unknown>(name: string): PprBoundaryState<T> {
  const page = usePage();
  const data = (page.props as Record<string, unknown>)[name] as T | undefined;
  const rescuedProps = (page as { rescuedProps?: string[] }).rescuedProps;
  const isRescued = Array.isArray(rescuedProps) && rescuedProps.includes(name);

  let status: 'pending' | 'resolved' | 'rescued';
  if (isRescued) {
    status = 'rescued';
  } else if (data !== undefined) {
    status = 'resolved';
  } else {
    status = 'pending';
  }

  return { name, status, data };
}

import type { ReactNode } from 'react';

export interface PprShellProps {
  children: ReactNode;
}

/**
 * Marker component for public shell content.
 * No runtime behavior — documentation and dev-tooling hint only.
 */
export function PprShell({ children }: PprShellProps) {
  return <>{children}</>;
}

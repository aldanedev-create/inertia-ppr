import { getContext, setContext } from 'svelte';
import { createPprConfig, type PprSvelteConfig } from './config.svelte';

export const PPR_CONTEXT_KEY = Symbol('inertia-ppr');

export class PprContext {
  enabled = $state(true);
  boundaries = $state<string[]>([]);
  config = $state<PprSvelteConfig>({});

  constructor(options: { enabled: boolean; config: PprSvelteConfig }) {
    this.enabled = options.enabled;
    this.config = options.config;
  }

  register(name: string): void {
    if (!this.boundaries.includes(name)) {
      this.boundaries.push(name);
    }
  }

  unregister(name: string): void {
    const idx = this.boundaries.indexOf(name);
    if (idx !== -1) {
      this.boundaries.splice(idx, 1);
    }
  }
}

export interface PprContextLike {
  readonly enabled: boolean;
  readonly boundaries: string[];
  readonly config: PprSvelteConfig;
  register(name: string): void;
  unregister(name: string): void;
}

const FALLBACK: PprContextLike = {
  enabled: true,
  boundaries: [],
  config: createPprConfig(),
  register: () => {},
  unregister: () => {},
};

export function setPprContext(ctx: PprContext): PprContext {
  setContext(PPR_CONTEXT_KEY, ctx);
  return ctx;
}

export function getPprContext(): PprContextLike {
  const ctx = getContext<PprContext | undefined>(PPR_CONTEXT_KEY);
  return ctx ?? FALLBACK;
}

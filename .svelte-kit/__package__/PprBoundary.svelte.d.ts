import type { Snippet } from 'svelte';
import type { PprBoundaryScope } from './types.js';
type $$ComponentProps = {
    name: string | string[];
    fallback?: Snippet;
    rescue?: Snippet<[PprBoundaryScope]>;
    children?: Snippet<[PprBoundaryScope]>;
};
declare const PprBoundary: import("svelte").Component<$$ComponentProps, {}, "">;
type PprBoundary = ReturnType<typeof PprBoundary>;
export default PprBoundary;
//# sourceMappingURL=PprBoundary.svelte.d.ts.map
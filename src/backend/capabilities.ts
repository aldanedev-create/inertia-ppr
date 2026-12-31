/**
 * @experimental Proposed contract — not yet validated against any real
 * Inertia backend adapter. Report §7: "The core may define TypeScript
 * interfaces for server integrations, but these interfaces do not
 * automatically make PHP or Python backends compatible."
 */
export interface PprBackendCapabilities {
  deferredProps: boolean;
  partialReloads: boolean;
  ssr: boolean;
  responseHeaders: boolean;
  responseCookies: boolean;
  invalidationHooks: boolean;
}

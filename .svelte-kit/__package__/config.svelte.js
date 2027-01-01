export const DEFAULT_SKELETON = {
    lines: 3,
    height: '1em',
    gap: '0.25em',
    rounded: '0.25em',
    width: '100%',
    label: 'Loading',
};
export const DEFAULT_RESCUE = {
    message: 'Failed to load.',
    retryLabel: 'Retry',
};
export function createPprConfig(config = {}) {
    return {
        ...config,
        skeleton: { ...DEFAULT_SKELETON, ...(config.skeleton ?? {}) },
        rescue: { ...DEFAULT_RESCUE, ...(config.rescue ?? {}) },
    };
}

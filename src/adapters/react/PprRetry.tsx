import { pprReload } from './reload';

export interface PprRetryProps {
  name: string | string[];
  reloading?: boolean;
  message?: string;
  retryLabel?: string;
}

export function PprRetry({
  name,
  reloading = false,
  message = 'Failed to load.',
  retryLabel = 'Retry',
}: PprRetryProps) {
  return (
    <div role="alert" data-ppr-rescue>
      <p>{message}</p>
      <button type="button" disabled={reloading} onClick={() => pprReload(name)}>
        {retryLabel}
      </button>
    </div>
  );
}

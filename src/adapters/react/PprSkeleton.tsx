export interface PprSkeletonProps {
  lines?: number;
}

export function PprSkeleton({ lines = 3 }: PprSkeletonProps) {
  return (
    <div data-ppr-skeleton aria-busy="true" aria-label="Loading">
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          style={{
            height: '1em',
            margin: '0.25em 0',
            backgroundColor: 'currentColor',
            opacity: 0.1,
            borderRadius: '0.25em',
          }}
        />
      ))}
    </div>
  );
}

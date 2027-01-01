export interface PprSkeletonProps {
  lines?: number;
  height?: string;
  gap?: string;
  rounded?: string;
  width?: string;
  label?: string;
}

export function PprSkeleton({
  lines = 3,
  height = '1em',
  gap = '0.25em',
  rounded = '0.25em',
  width = '100%',
  label = 'Loading',
}: PprSkeletonProps) {
  return (
    <div
      data-ppr-skeleton=""
      aria-busy="true"
      aria-label={label}
      style={{ display: 'flex', flexDirection: 'column', gap }}
    >
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          style={{
            height,
            width,
            backgroundColor: 'currentColor',
            opacity: 0.1,
            borderRadius: rounded,
          }}
        />
      ))}
    </div>
  );
}

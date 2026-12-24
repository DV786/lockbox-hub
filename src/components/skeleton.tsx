// docs/V1/UI_DESIGN.md 5. The parent says aria-busy and names what is loading.
export function Skeleton({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none ${className}`} />
  );
}

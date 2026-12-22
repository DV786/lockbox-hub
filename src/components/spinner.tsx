export function Spinner({ label }: { label: string }) {
  return (
    <div role="status" className="flex justify-center py-8">
      <span
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-2 border-text-muted border-t-transparent motion-reduce:animate-none"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}

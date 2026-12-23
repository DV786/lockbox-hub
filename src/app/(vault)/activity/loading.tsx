import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <main aria-busy="true" className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-4 p-4">
      <p role="status" className="sr-only">
        Loading...
      </p>
      <Skeleton className="h-8 w-40" />
      {[0, 1, 2, 3].map((row) => (
        <Skeleton key={row} className="h-14 w-full" />
      ))}
    </main>
  );
}

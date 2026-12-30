import { Skeleton } from "@/components/skeleton";
import { pagePadding, pageWidth } from "@/components/classes";

export default function Loading() {
  return (
    <main aria-busy="true" className={`${pageWidth} flex flex-1 flex-col gap-4 ${pagePadding}`}>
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

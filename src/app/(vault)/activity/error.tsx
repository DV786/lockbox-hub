"use client";

import { Banner } from "@/components/banner";
import { Button } from "@/components/button";

export default function ActivityError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center gap-4 p-4">
      <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
      <Button onClick={() => retry()}>Retry</Button>
    </main>
  );
}

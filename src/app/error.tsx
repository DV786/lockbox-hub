"use client";

import { Banner } from "@/components/banner";
import { Button } from "@/components/button";

// A group's error.tsx does not wrap its own layout, and the signed-in layout reads the database.
export default function AppError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center gap-4 p-4">
      <h1 className="sr-only">Something went wrong</h1>
      <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
      <Button onClick={() => retry()}>Retry</Button>
    </main>
  );
}

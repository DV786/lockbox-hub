"use client";

import { Banner } from "@/components/banner";
import { Button } from "@/components/button";

export default function AuthError({ retry }: { retry: () => void }) {
  return (
    <>
      <h1 className="sr-only">Something went wrong</h1>
      <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
      <Button onClick={() => retry()}>Retry</Button>
    </>
  );
}

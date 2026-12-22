"use client";

import { Banner } from "@/components/banner";
import { Button } from "@/components/button";

export default function AuthError({ retry }: { retry: () => void }) {
  return (
    <>
      <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
      <Button onClick={() => retry()}>Retry</Button>
    </>
  );
}

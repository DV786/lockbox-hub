"use client";

import { useEffect } from "react";
import { clearClipboard } from "@/lib/clipboard";
import { clearVaultKey } from "@/lib/crypto/key-store";
import { isLoggingOut } from "./log-out";

const PING_EVERY_MS = 60_000;
const WATCH_EVERY_MS = 15_000;
// Used until the first reply: the shortest timeout a user can choose.
const SHORTEST_TIMEOUT_MS = 60 * 60 * 1000;

// Keeps the session alive while the app is used and leaves when the server says it is over
// (docs/DESIGN.md 4.5). The server decides, so an idle tab cannot end a session used in another.
export function SessionWatcher() {
  useEffect(() => {
    let deadline = Date.now() + SHORTEST_TIMEOUT_MS;
    let lastPing = 0;
    let done = false;

    function leave() {
      if (done || isLoggingOut()) return;
      done = true;
      clearVaultKey();
      // A full page load, so nothing decrypted stays in memory. The clipboard is cleared first if it can be.
      void clearClipboard().then(() => window.location.replace("/login?expired=1"));
    }

    async function check(method: "GET" | "POST") {
      try {
        const response = await fetch("/api/auth/session", { method });
        if (response.status === 401) return leave();
        if (response.ok) {
          deadline = Date.now() + (await response.json()).expiresIn * 1000;
          return;
        }
      } catch {
        // No network: decided below.
      }
      // Past the deadline and the server cannot confirm the session: leave, to be safe.
      if (Date.now() >= deadline) leave();
    }

    function activity() {
      if (Date.now() - lastPing < PING_EVERY_MS) return;
      lastPing = Date.now();
      void check("POST");
    }

    // Compared with the clock, so time spent asleep counts.
    function watch() {
      if (Date.now() >= deadline) void check("GET");
    }

    // Opening the page is activity.
    activity();
    window.addEventListener("pointerdown", activity);
    window.addEventListener("keydown", activity);
    document.addEventListener("visibilitychange", watch);
    const timer = setInterval(watch, WATCH_EVERY_MS);

    return () => {
      done = true;
      window.removeEventListener("pointerdown", activity);
      window.removeEventListener("keydown", activity);
      document.removeEventListener("visibilitychange", watch);
      clearInterval(timer);
    };
  }, []);

  return null;
}

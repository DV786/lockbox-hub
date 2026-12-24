"use client";

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};
const format = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

// The server does not know the reader's time zone, so the time is written in the browser.
export function LocalTime({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    noSubscribe,
    () => format.format(new Date(iso)),
    () => "",
  );
  return <time dateTime={iso}>{text}</time>;
}

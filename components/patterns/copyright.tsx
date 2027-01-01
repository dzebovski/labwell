"use client";

import { useSyncExternalStore } from "react";

/** The year does not change while someone reads the page. */
const subscribe = () => () => {};

/**
 * "© {year} LabWell…". The pages are static, so their HTML carries the year of the last publication; the browser
 * then shows the current one. Never an earlier year: the clock of the visitor's computer may be wrong.
 */
export function Copyright({ text, publishedYear }: { text: string; publishedYear: number }) {
  const year = useSyncExternalStore(
    subscribe,
    () => Math.max(publishedYear, new Date().getFullYear()),
    () => publishedYear,
  );
  return <span>{text.replace("{year}", String(year))}</span>;
}

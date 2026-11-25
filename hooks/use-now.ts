"use client";

import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, MINUTE);
  return () => clearInterval(id);
}

/** The current minute as a timestamp; stable between calls so React can compare snapshots. */
const getMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE;
const getServerMinute = () => null;

/**
 * The visitor's clock, to the minute, re-read every minute.
 * Null during server rendering and hydration, so markup matches the server's.
 */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribe, getMinute, getServerMinute);
  return minute === null ? null : new Date(minute);
}

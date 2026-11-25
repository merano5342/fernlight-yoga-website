"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** The page's origin (e.g. https://fernlight.studio); empty during server rendering and hydration. */
export function useOrigin(): string {
  return useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => "",
  );
}

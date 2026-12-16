"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** The page origin, available only on the client (empty during server render). */
export function useOrigin(): string {
  return useSyncExternalStore(
    noop,
    () => window.location.origin,
    () => "",
  );
}

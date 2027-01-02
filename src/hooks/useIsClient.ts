import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/**
 * False on the server and while hydrating server HTML, true afterwards.
 * Always true when the app renders in the browser only.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/** `useLayoutEffect` without the server warning in React 18. */
export const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

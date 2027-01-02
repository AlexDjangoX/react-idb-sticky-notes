import { useEffect, useSyncExternalStore } from "react";

import type MarkdownEngine from "./MarkdownEngine";

type EngineState = typeof MarkdownEngine | "loading" | "failed";

let state: EngineState = "loading";
let requested = false;
const listeners = new Set<() => void>();

function settle(next: EngineState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function loadMarkdownEngine() {
  if (requested) return;
  requested = true;
  import("./MarkdownEngine").then(
    (module) => settle(module.default),
    () => settle("failed"),
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getState = () => state;
const getServerState = (): EngineState => "loading";

/**
 * Loads the Markdown renderer on first use. Unlike `React.lazy`, it renders
 * at once when the renderer is already loaded and has no reveal delay.
 */
export function useMarkdownEngine(): EngineState {
  useEffect(loadMarkdownEngine, []);
  return useSyncExternalStore(subscribe, getState, getServerState);
}

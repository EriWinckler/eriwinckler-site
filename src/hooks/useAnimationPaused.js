import { useSyncExternalStore } from "react";

// The visitor's choice to pause the hero animation, kept across visits and tabs.
const KEY = "hero-animation";
const listeners = new Set();
// The choice made on this page wins over storage, so pausing works even when storage refuses to
// save it (blocked, private mode, quota full). Undefined until the visitor clicks here.
let current;

function read() {
  if (current !== undefined) return current;
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function subscribe(onChange) {
  listeners.add(onChange);
  // Another tab changed the choice: follow storage again.
  const onStorage = (event) => {
    if (event.key === KEY) {
      current = undefined;
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function setAnimationPaused(paused) {
  current = paused ? "paused" : null;
  try {
    if (paused) localStorage.setItem(KEY, "paused");
    else localStorage.removeItem(KEY);
  } catch {
    // Not saved for the next visit; this page still honors the choice through `current`.
  }
  listeners.forEach((onChange) => onChange());
}

/** True when the visitor paused the hero animation. The server snapshot is false (not paused). */
export function useAnimationPaused() {
  return useSyncExternalStore(
    subscribe,
    () => read() === "paused",
    () => false
  );
}

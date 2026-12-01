import { useSyncExternalStore } from "react";

// The visitor's choice to pause the hero animation, kept across visits and tabs.
const KEY = "hero-animation";
const listeners = new Set();
// Used when storage is unavailable (blocked or private mode): the choice then lasts for this page.
let fallback = null;

function read() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return fallback;
  }
}

function subscribe(onChange) {
  listeners.add(onChange);
  const onStorage = (event) => {
    if (event.key === KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function setAnimationPaused(paused) {
  try {
    if (paused) localStorage.setItem(KEY, "paused");
    else localStorage.removeItem(KEY);
  } catch {
    fallback = paused ? "paused" : null;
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

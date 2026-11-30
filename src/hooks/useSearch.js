import { useSyncExternalStore } from "react";

// The query string never changes without a navigation, so there is nothing to subscribe to.
const subscribe = () => () => {};

/**
 * The page's query string. The server snapshot is empty, so the prerendered HTML and the first
 * client render agree (both show the default variant); React then re-renders with the real value.
 */
export function useSearch() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => ""
  );
}

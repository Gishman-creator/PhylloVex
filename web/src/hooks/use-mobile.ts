import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 767px)";
const subscribe = (change: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", change);
  return () => m.removeEventListener("change", change);
};

export const useIsMobile = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);

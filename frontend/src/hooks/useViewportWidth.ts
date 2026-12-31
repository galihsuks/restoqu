import { useSyncExternalStore } from "react";
const subscribe = (notify: () => void) => {
  window.addEventListener("resize", notify);
  return () => window.removeEventListener("resize", notify);
};
const getWidth = () => window.innerWidth;

export const useViewportWidth = () => useSyncExternalStore(subscribe, getWidth);

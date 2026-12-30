import { useEffect, useRef } from "react";
import type { NavigateFunction } from "react-router-dom";

const PLAY_EXIT_GUARD_KEY = "playExitGuard";

let ignoreNextPlayPop = false;

export function isPlayExitGuardActive() {
  const state = window.history.state;
  return Boolean(
    state &&
      typeof state === "object" &&
      PLAY_EXIT_GUARD_KEY in state &&
      (state as { playExitGuard?: boolean }).playExitGuard
  );
}

/** Leave a play route without keeping the session in browser history. */
export function leavePlaySession(navigate: NavigateFunction, to: string) {
  const replaceWithDestination = () => {
    navigate(to, { replace: true });
  };

  if (!isPlayExitGuardActive()) {
    replaceWithDestination();
    return;
  }

  ignoreNextPlayPop = true;

  const handlePopState = () => {
    window.removeEventListener("popstate", handlePopState);
    replaceWithDestination();
  };

  window.addEventListener("popstate", handlePopState);
  window.history.back();
}

export function usePlayExitOnBack(enabled: boolean, onExit: () => void) {
  const onExitRef = useRef(onExit);
  onExitRef.current = onExit;
  const handledRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    handledRef.current = false;

    if (!isPlayExitGuardActive()) {
      window.history.pushState({ [PLAY_EXIT_GUARD_KEY]: true }, "");
    }

    const handlePopState = () => {
      if (ignoreNextPlayPop) {
        ignoreNextPlayPop = false;
        return;
      }
      if (handledRef.current) return;
      handledRef.current = true;
      onExitRef.current();
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [enabled]);
}

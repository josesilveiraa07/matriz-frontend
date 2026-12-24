"use client";

import { useEffect } from "react";

/** True when the page came from the back/forward cache instead of a fresh load. */
export function isRestoredFromCache(event: Pick<PageTransitionEvent, "persisted">): boolean {
  return event.persisted === true;
}

/**
 * After logout, "back" can restore a protected page from the bfcache with its old DOM.
 * Reloading re-runs the proxy, which redirects to the login when the session is gone.
 */
export function BfcacheGuard() {
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (isRestoredFromCache(event)) window.location.reload();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);
  return null;
}

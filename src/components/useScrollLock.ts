"use client";

import { useEffect } from "react";

/**
 * Lock background page scroll while a modal/overlay is open. Restores the prior
 * `overflow` on close (or when `active` flips back to false).
 */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [active]);
}

"use client";

import { useEffect, useState } from "react";
import { formatCountdown } from "@lib/store/format";

/** Formats a remaining-seconds countdown as `Dd Hh Mm` and ticks every minute. */
export function CountdownPill({ secondsRemaining }: { readonly secondsRemaining: number }) {
  const [remaining, setRemaining] = useState(secondsRemaining);

  useEffect(() => {
    setRemaining(secondsRemaining);
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 60)), 60_000);
    return () => clearInterval(id);
  }, [secondsRemaining]);

  return (
    <span className="rounded-full bg-val-panel px-3 py-1 text-xs font-medium text-val-mute">
      Resets in {formatCountdown(remaining)}
    </span>
  );
}

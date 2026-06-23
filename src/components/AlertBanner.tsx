"use client";

import type { FavoriteSkin } from "@lib/types";

interface AlertBannerProps {
  readonly matches: readonly FavoriteSkin[];
  readonly onDismiss: () => void;
}

/** In-app banner announcing favorited skins found in today's store (VSV-8). */
export function AlertBanner({ matches, onDismiss }: AlertBannerProps) {
  if (matches.length === 0) return null;
  const names = matches.map((m) => m.skinName).join(", ");

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-4 rounded-lg border border-val-red/40 bg-val-red/10 px-4 py-3"
    >
      <p className="text-sm">
        <span className="mr-2">⭐</span>
        <span className="font-semibold text-val-red">
          {matches.length === 1 ? "A favorite is in your store:" : `${matches.length} favorites are in your store:`}
        </span>{" "}
        <span className="text-val-ink">{names}</span>
      </p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss alert"
        className="rounded px-2 text-val-mute transition hover:text-val-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
      >
        ✕
      </button>
    </div>
  );
}

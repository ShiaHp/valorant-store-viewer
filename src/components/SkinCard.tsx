"use client";

import { useState } from "react";
import type { SkinOffer } from "@lib/types";
import { ItemPreviewModal } from "./ItemPreviewModal";
import { OwnedBadge } from "./OwnedBadge";

interface SkinCardProps {
  readonly offer: SkinOffer;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (offer: SkinOffer) => void;
}

/** A daily-store skin tile. Click the art to preview (video when available); heart to favorite. */
export function SkinCard({ offer, isFavorite, onToggleFavorite }: SkinCardProps) {
  const [previewing, setPreviewing] = useState(false);

  return (
    <article
      className="group relative overflow-hidden rounded-lg bg-val-panel p-4 transition hover:ring-1 hover:ring-val-red"
      style={offer.tier ? { boxShadow: `inset 0 -2px 0 ${offer.tier.highlightColor}` } : undefined}
    >
      <button
        type="button"
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={isFavorite}
        onClick={() => onToggleFavorite(offer)}
        className="absolute right-3 top-3 z-10 rounded text-xl leading-none transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
      >
        <span className={isFavorite ? "text-val-red" : "text-val-mute"}>{isFavorite ? "♥" : "♡"}</span>
      </button>

      <button
        type="button"
        onClick={() => setPreviewing(true)}
        aria-label={`Preview ${offer.weaponName} ${offer.skinName}`}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
      >
        <div className="flex h-28 items-center justify-center">
          {offer.displayIcon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={offer.displayIcon} alt={offer.skinName} className="max-h-full object-contain transition group-hover:scale-105" />
          ) : (
            <div className="h-full w-full animate-pulse rounded bg-black/20" />
          )}
        </div>

        <div className="mt-3">
          <p className="text-xs uppercase tracking-wide text-val-mute">{offer.weaponName}</p>
          <h3 className="truncate font-display text-sm font-semibold">{offer.skinName}</h3>
          <p className="mt-1 flex items-center gap-2 text-sm text-val-gold">
            {offer.costVp.toLocaleString()} VP
            {offer.owned && <OwnedBadge />}
          </p>
        </div>
      </button>

      <ItemPreviewModal
        item={
          previewing
            ? {
                name: offer.skinName,
                displayIcon: offer.displayIcon,
                video: offer.video,
                levels: offer.levels,
                variants: offer.variants,
                costVp: offer.costVp,
              }
            : null
        }
        onClose={() => setPreviewing(false)}
      />
    </article>
  );
}

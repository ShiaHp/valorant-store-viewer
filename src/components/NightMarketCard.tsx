"use client";

import type { NightMarketOffer } from "@lib/types";

interface NightMarketCardProps {
  readonly offer: NightMarketOffer;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (offer: NightMarketOffer) => void;
}

/** A Night Market tile — same visual language as SkinCard, plus the discount. */
export function NightMarketCard({ offer, isFavorite, onToggleFavorite }: NightMarketCardProps) {
  return (
    <article
      className="group relative overflow-hidden rounded-lg bg-val-panel p-4 transition hover:ring-1 hover:ring-val-red"
      style={offer.tier ? { boxShadow: `inset 0 -2px 0 ${offer.tier.highlightColor}` } : undefined}
    >
      <span className="absolute left-3 top-3 z-10 rounded bg-val-red px-1.5 py-0.5 text-xs font-bold text-white">
        -{offer.discountPercent}%
      </span>

      <button
        type="button"
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={isFavorite}
        onClick={() => onToggleFavorite(offer)}
        className="absolute right-3 top-3 z-10 rounded text-xl leading-none transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
      >
        <span className={isFavorite ? "text-val-red" : "text-val-mute"}>{isFavorite ? "♥" : "♡"}</span>
      </button>

      <div className="flex h-28 items-center justify-center">
        {offer.displayIcon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={offer.displayIcon} alt={offer.skinName} className="max-h-full object-contain" />
        ) : (
          <div className="h-full w-full animate-pulse rounded bg-black/20" />
        )}
      </div>

      <div className="mt-3">
        <p className="text-xs uppercase tracking-wide text-val-mute">{offer.weaponName}</p>
        <h3 className="truncate font-display text-sm font-semibold">{offer.skinName}</h3>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="text-sm font-semibold text-val-gold">
            {offer.discountedCostVp.toLocaleString()} VP
          </span>
          <span className="text-xs text-val-mute line-through">{offer.costVp.toLocaleString()}</span>
        </p>
      </div>
    </article>
  );
}

"use client";

import type { BundleOffer } from "@lib/types";
import { CountdownPill } from "./CountdownPill";

/** Featured bundle banner with its included items and total price. */
export function BundleCard({ bundle }: { readonly bundle: BundleOffer }) {
  return (
    <section className="overflow-hidden rounded-xl bg-val-panel">
      <div className="relative h-40 w-full bg-black/30">
        {bundle.displayIcon && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bundle.displayIcon} alt={bundle.name} className="h-full w-full object-cover opacity-90" />
        )}
        <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 to-transparent p-4">
          <h2 className="font-display text-xl font-bold">{bundle.name}</h2>
          <CountdownPill secondsRemaining={bundle.secondsRemaining} />
        </div>
      </div>

      <div className="flex items-center justify-between p-4">
        <div className="flex flex-wrap gap-2 text-xs text-val-mute">
          {bundle.items.map((it) => (
            <span key={it.itemId} className="rounded bg-black/30 px-2 py-1">
              {it.name}
            </span>
          ))}
        </div>
        <div className="text-right">
          {bundle.totalDiscountedCostVp != null && (
            <p className="text-lg font-semibold text-val-gold">
              {bundle.totalDiscountedCostVp.toLocaleString()} VP
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

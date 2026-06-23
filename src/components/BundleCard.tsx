"use client";

import { useState } from "react";
import type { BundleItem, BundleOffer } from "@lib/types";
import { CountdownPill } from "./CountdownPill";
import { ItemPreviewModal } from "./ItemPreviewModal";

/** Featured bundle banner with its included items (click to preview) and total price. */
export function BundleCard({ bundle }: { readonly bundle: BundleOffer }) {
  const [preview, setPreview] = useState<BundleItem | null>(null);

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

      <div className="flex items-center justify-between gap-4 p-4">
        <div className="flex flex-wrap gap-2 text-xs">
          {bundle.items.map((it) => (
            <button
              key={it.itemId || it.name}
              type="button"
              onClick={() => setPreview(it)}
              className="rounded bg-black/30 px-2 py-1 text-val-mute transition hover:bg-black/50 hover:text-val-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
            >
              {it.name}
            </button>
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

      <ItemPreviewModal
        item={preview}
        onClose={() => setPreview(null)}
      />
    </section>
  );
}

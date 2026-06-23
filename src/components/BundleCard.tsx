"use client";

import { useState } from "react";
import type { BundleItem, BundleOffer } from "@lib/types";
import { CountdownPill } from "./CountdownPill";
import { ItemPreviewModal } from "./ItemPreviewModal";
import { BundleGalleryModal } from "./BundleGalleryModal";

/**
 * Featured bundle banner. Click the banner (or "View all items") for a quick-look
 * gallery of everything in the bundle; click a single chip to preview just that item.
 */
export function BundleCard({ bundle }: { readonly bundle: BundleOffer }) {
  const [preview, setPreview] = useState<BundleItem | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);

  return (
    <section className="overflow-hidden rounded-xl bg-val-panel">
      <button
        type="button"
        onClick={() => setGalleryOpen(true)}
        aria-label={`Quick look at ${bundle.name} — ${bundle.items.length} items`}
        className="group relative block h-40 w-full bg-black/30 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
      >
        {bundle.displayIcon && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bundle.displayIcon}
            alt={bundle.name}
            className="h-full w-full object-cover opacity-90 transition group-hover:opacity-100"
          />
        )}
        <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 to-transparent p-4">
          <h2 className="font-display text-xl font-bold">{bundle.name}</h2>
          <CountdownPill secondsRemaining={bundle.secondsRemaining} />
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-val-ink opacity-0 transition group-hover:opacity-100">
          Quick look →
        </span>
      </button>

      <div className="flex items-center justify-between gap-4 p-4">
        <div className="flex flex-wrap gap-2 text-xs">
          {bundle.items.map((it) => (
            <button
              key={it.itemId || it.name}
              type="button"
              onClick={() => setPreview(it)}
              className="rounded bg-black/30 px-2 py-1 text-val-mute transition hover:bg-black/50 hover:text-val-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
            >
              {it.owned && <span className="mr-1 text-emerald-400">✓</span>}
              {it.name}
            </button>
          ))}
        </div>
        <div className="shrink-0 text-right">
          {bundle.totalDiscountedCostVp != null && (
            <p className="text-lg font-semibold text-val-gold">
              {bundle.totalDiscountedCostVp.toLocaleString()} VP
            </p>
          )}
          <button
            type="button"
            onClick={() => setGalleryOpen(true)}
            className="mt-1 text-xs text-val-mute underline-offset-2 transition hover:text-val-ink hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
          >
            View all {bundle.items.length} items
          </button>
        </div>
      </div>

      <ItemPreviewModal item={preview} onClose={() => setPreview(null)} />
      <BundleGalleryModal bundle={galleryOpen ? bundle : null} onClose={() => setGalleryOpen(false)} />
    </section>
  );
}

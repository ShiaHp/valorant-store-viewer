"use client";

import { useEffect, useState } from "react";
import type { BundleItem, BundleOffer } from "@lib/types";
import { CountdownPill } from "./CountdownPill";
import { ItemPreviewModal } from "./ItemPreviewModal";
import { OwnedBadge } from "./OwnedBadge";
import { useScrollLock } from "./useScrollLock";

interface BundleGalleryModalProps {
  readonly bundle: BundleOffer | null;
  readonly onClose: () => void;
}

/** Quick-look gallery: every item in a bundle. Click a tile to preview it (video). */
export function BundleGalleryModal({ bundle, onClose }: BundleGalleryModalProps) {
  useScrollLock(bundle !== null);
  const [preview, setPreview] = useState<BundleItem | null>(null);

  useEffect(() => {
    if (!bundle) return;
    const onKey = (e: KeyboardEvent) => {
      // While an item preview is open, let it handle Esc; don't also close the gallery.
      if (e.key === "Escape" && !preview) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bundle, preview, onClose]);

  // Drop any open preview when the gallery itself closes.
  useEffect(() => {
    if (!bundle) setPreview(null);
  }, [bundle]);

  if (!bundle) return null;

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${bundle.name} contents`}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-val-panel shadow-2xl"
        >
          <header className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
            <div>
              <h2 className="font-display text-xl font-bold">{bundle.name}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {bundle.totalDiscountedCostVp != null && (
                  <span className="text-lg font-semibold text-val-gold">
                    {bundle.totalDiscountedCostVp.toLocaleString()} VP
                  </span>
                )}
                {bundle.totalBaseCostVp != null &&
                  bundle.totalBaseCostVp !== bundle.totalDiscountedCostVp && (
                    <span className="text-sm text-val-mute line-through">
                      {bundle.totalBaseCostVp.toLocaleString()}
                    </span>
                  )}
                <CountdownPill secondsRemaining={bundle.secondsRemaining} />
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded px-2 text-val-mute transition hover:text-val-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
            >
              ✕
            </button>
          </header>

          <div className="grid grid-cols-2 gap-4 overflow-y-auto p-5 sm:grid-cols-3 md:grid-cols-4">
            {bundle.items.map((it) => (
              <button
                key={it.itemId || it.name}
                type="button"
                onClick={() => setPreview(it)}
                aria-label={`Preview ${it.name}`}
                className="rounded-lg bg-val-dark/60 p-3 text-left transition hover:ring-1 hover:ring-val-red focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
              >
                <div className="flex h-24 items-center justify-center">
                  {it.displayIcon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.displayIcon} alt={it.name} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded bg-black/20 text-[0.65rem] text-val-mute">
                      No preview
                    </div>
                  )}
                </div>
                <p className="mt-2 truncate text-sm font-medium" title={it.name}>
                  {it.name}
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  {it.costVp > 0 && <span className="text-xs text-val-gold">{it.costVp.toLocaleString()} VP</span>}
                  {it.owned && <OwnedBadge />}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <ItemPreviewModal item={preview} onClose={() => setPreview(null)} />
    </>
  );
}

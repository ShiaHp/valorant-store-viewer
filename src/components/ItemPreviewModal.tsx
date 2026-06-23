"use client";

import { useEffect } from "react";
import { useScrollLock } from "./useScrollLock";

export interface PreviewItem {
  readonly name: string;
  readonly displayIcon: string | null;
  readonly video?: string | null;
  readonly costVp?: number;
}

interface ItemPreviewModalProps {
  readonly item: PreviewItem | null;
  readonly onClose: () => void;
}

/** Lightbox showing a bundle item's art, name, and price. Closes on Esc/backdrop. */
export function ItemPreviewModal({ item, onClose }: ItemPreviewModalProps) {
  useScrollLock(item !== null);
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-val-panel p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute right-3 top-3 rounded px-2 text-val-mute transition hover:text-val-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
        >
          ✕
        </button>

        <div className="flex min-h-[16rem] items-center justify-center">
          {item.video ? (
            <video
              src={item.video}
              poster={item.displayIcon ?? undefined}
              className="max-h-[70vh] w-full rounded"
              autoPlay
              muted
              loop
              controls
              playsInline
            />
          ) : item.displayIcon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.displayIcon} alt={item.name} className="max-h-[70vh] max-w-full object-contain" />
          ) : (
            <p className="text-sm text-val-mute">No preview available for this item.</p>
          )}
        </div>

        <h3 className="mt-4 text-center font-display text-lg font-semibold">{item.name}</h3>
        {item.costVp ? (
          <p className="mt-1 text-center text-sm text-val-gold">{item.costVp.toLocaleString()} VP</p>
        ) : null}
      </div>
    </div>
  );
}

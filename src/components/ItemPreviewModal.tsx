"use client";

import { useEffect, useMemo, useState } from "react";
import type { SkinLevel } from "@lib/types";
import { useScrollLock } from "./useScrollLock";

export interface PreviewItem {
  readonly name: string;
  readonly displayIcon: string | null;
  readonly video?: string | null;
  /** Per-level videos; when present (and >1), the modal shows a level selector. */
  readonly levels?: readonly SkinLevel[];
  readonly costVp?: number;
}

interface ItemPreviewModalProps {
  readonly item: PreviewItem | null;
  readonly onClose: () => void;
}

/** Index of the first level that has a video, else 0. */
function defaultLevel(levels: readonly SkinLevel[]): number {
  const idx = levels.findIndex((l) => l.video);
  return idx === -1 ? 0 : idx;
}

/** Lightbox showing a skin's art/video, with a per-level selector. Esc/backdrop closes. */
export function ItemPreviewModal({ item, onClose }: ItemPreviewModalProps) {
  useScrollLock(item !== null);

  const levels = useMemo<readonly SkinLevel[]>(() => item?.levels ?? [], [item]);
  const [selected, setSelected] = useState(0);

  // Reset the selected level whenever a new item opens.
  useEffect(() => {
    if (item) setSelected(defaultLevel(item.levels ?? []));
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  const activeVideo = useMemo(() => {
    if (levels.length > 0) return levels[selected]?.video ?? null;
    return item?.video ?? null;
  }, [levels, selected, item]);

  if (!item) return null;
  const showLevels = levels.length > 1;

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
          {activeVideo ? (
            <video
              key={activeVideo}
              src={activeVideo}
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

        {showLevels && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {levels.map((lvl, i) => (
              <button
                key={lvl.name}
                type="button"
                onClick={() => setSelected(i)}
                aria-pressed={i === selected}
                className={`rounded px-3 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red ${
                  i === selected ? "bg-val-red text-white" : "bg-black/30 text-val-mute hover:text-val-ink"
                }`}
                title={lvl.video ? `${lvl.name} — has a video` : `${lvl.name} — no video`}
              >
                {lvl.name}
                {!lvl.video && <span className="ml-1 opacity-60">·</span>}
              </button>
            ))}
          </div>
        )}

        <h3 className="mt-4 text-center font-display text-lg font-semibold">{item.name}</h3>
        {item.costVp ? (
          <p className="mt-1 text-center text-sm text-val-gold">{item.costVp.toLocaleString()} VP</p>
        ) : null}
      </div>
    </div>
  );
}

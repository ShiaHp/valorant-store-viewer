"use client";

import { useEffect, useMemo, useState } from "react";
import type { SkinLevel } from "@lib/types";
import { useScrollLock } from "./useScrollLock";

export interface PreviewItem {
  readonly name: string;
  readonly displayIcon: string | null;
  readonly video?: string | null;
  /** Per-level videos; rendered as a "Levels" selector when there's more than one. */
  readonly levels?: readonly SkinLevel[];
  /** Per-chroma videos; rendered as a "Variants" selector when there's more than one. */
  readonly variants?: readonly SkinLevel[];
  readonly costVp?: number;
}

interface ItemPreviewModalProps {
  readonly item: PreviewItem | null;
  readonly onClose: () => void;
}

interface Clip {
  readonly key: string;
  readonly label: string;
  readonly video: string | null;
  readonly swatch?: string | null;
}

/** Lightbox showing a skin's art/video, with Level and Variant selectors. */
export function ItemPreviewModal({ item, onClose }: ItemPreviewModalProps) {
  useScrollLock(item !== null);

  const levelClips = useMemo<Clip[]>(
    () => (item?.levels ?? []).map((l, i) => ({ key: `L${i}`, label: l.name, video: l.video })),
    [item],
  );
  const variantClips = useMemo<Clip[]>(
    () => (item?.variants ?? []).map((v, i) => ({ key: `V${i}`, label: v.name, video: v.video, swatch: v.swatch })),
    [item],
  );
  const allClips = useMemo(() => [...levelClips, ...variantClips], [levelClips, variantClips]);

  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  // On open, default to the first clip that actually has a video.
  useEffect(() => {
    if (!item) return;
    setSelectedKey((allClips.find((c) => c.video) ?? allClips[0])?.key ?? null);
  }, [item, allClips]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  const activeVideo = useMemo(() => {
    const active = allClips.find((c) => c.key === selectedKey);
    return active ? active.video : item?.video ?? null;
  }, [allClips, selectedKey, item]);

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
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded-full bg-black/40 px-2 py-0.5 text-val-mute transition hover:bg-black/60 hover:text-val-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
          >
            ✕
          </button>
        </div>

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

        <SelectorRow label="Levels" clips={levelClips} selectedKey={selectedKey} onSelect={setSelectedKey} />
        <SelectorRow label="Variants" clips={variantClips} selectedKey={selectedKey} onSelect={setSelectedKey} />

        <h3 className="mt-4 text-center font-display text-lg font-semibold">{item.name}</h3>
        {item.costVp ? (
          <p className="mt-1 text-center text-sm text-val-gold">{item.costVp.toLocaleString()} VP</p>
        ) : null}
      </div>
    </div>
  );
}

/** A labeled row of clip buttons (hidden when there's nothing to choose between). */
function SelectorRow({
  label,
  clips,
  selectedKey,
  onSelect,
}: {
  readonly label: string;
  readonly clips: readonly Clip[];
  readonly selectedKey: string | null;
  readonly onSelect: (key: string) => void;
}) {
  if (clips.length <= 1) return null;
  return (
    <div className="mt-3">
      <p className="mb-1 text-center text-[0.65rem] uppercase tracking-wide text-val-mute">{label}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {clips.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => onSelect(c.key)}
            aria-pressed={c.key === selectedKey}
            title={c.video ? `${c.label} — has a video` : `${c.label} — no video`}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red ${
              c.key === selectedKey ? "bg-val-red text-white" : "bg-black/30 text-val-mute hover:text-val-ink"
            }`}
          >
            {c.swatch && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.swatch} alt="" className="h-3.5 w-3.5 rounded-full ring-1 ring-white/30" />
            )}
            {c.label}
            {!c.video && <span className="ml-1 opacity-60">·</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

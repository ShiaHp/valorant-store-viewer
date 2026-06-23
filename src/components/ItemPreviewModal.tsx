"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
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

  const activeLabel = allClips.find((c) => c.key === selectedKey)?.label ?? null;
  const hasSelectors = levelClips.length > 1 || variantClips.length > 1;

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

        <h3 className="mt-4 font-display text-lg font-semibold">{item.name}</h3>
        {item.costVp ? <p className="mt-0.5 text-sm text-val-gold">{item.costVp.toLocaleString()} VP</p> : null}

        {hasSelectors && (
          <div className="mt-5 space-y-5">
            {levelClips.length > 1 && (
              <LevelsRow clips={levelClips} selectedKey={selectedKey} onSelect={setSelectedKey} />
            )}
            {variantClips.length > 1 && (
              <VariantsRow clips={variantClips} selectedKey={selectedKey} onSelect={setSelectedKey} />
            )}

            <p className="text-xs leading-relaxed text-val-mute">
              Click a level or variant to preview its showcase video.
            </p>

            {activeLabel && (
              <div className="flex items-center gap-2 border border-white/10 bg-black/30 px-4 py-2 text-sm font-semibold uppercase tracking-wider text-val-ink">
                <span className="text-teal-300">▶</span>
                {activeLabel}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const SECTION_LABEL = "text-[0.7rem] font-bold uppercase tracking-[0.2em] text-val-mute";

/** LEVELS row — VALORANT-style chevron/diamond pips connected by lines. */
function LevelsRow({
  clips,
  selectedKey,
  onSelect,
}: {
  readonly clips: readonly Clip[];
  readonly selectedKey: string | null;
  readonly onSelect: (key: string) => void;
}) {
  return (
    <div>
      <p className={SECTION_LABEL}>Levels</p>
      <div className="mt-2 inline-flex items-center">
        {clips.map((c, i) => {
          const selected = c.key === selectedKey;
          return (
            <Fragment key={c.key}>
              {i > 0 && <span className="h-px w-5 bg-white/25" />}
              <button
                type="button"
                onClick={() => onSelect(c.key)}
                aria-pressed={selected}
                aria-label={c.label}
                title={c.video ? `${c.label} — has a video` : `${c.label} — no video`}
                className="relative flex h-7 w-7 items-center justify-center focus:outline-none"
              >
                <span
                  className={`absolute inset-1 rotate-45 border transition ${
                    selected ? "border-teal-300 bg-teal-300/25" : "border-white/40"
                  } ${c.video ? "" : "opacity-40"}`}
                />
                <span className={`relative text-[0.7rem] ${selected ? "text-teal-200" : "text-white/70"}`}>✓</span>
              </button>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

/** VARIANTS row — notched square swatch tiles, the selected one teal-bordered. */
function VariantsRow({
  clips,
  selectedKey,
  onSelect,
}: {
  readonly clips: readonly Clip[];
  readonly selectedKey: string | null;
  readonly onSelect: (key: string) => void;
}) {
  const notch = { clipPath: "polygon(22% 0, 100% 0, 100% 78%, 78% 100%, 0 100%, 0 22%)" };
  return (
    <div>
      <p className={SECTION_LABEL}>Variants</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {clips.map((c) => {
          const selected = c.key === selectedKey;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => onSelect(c.key)}
              aria-pressed={selected}
              aria-label={c.label}
              title={c.video ? `${c.label} — has a video` : `${c.label} — no video`}
              className="relative h-11 w-11 p-0.5 transition focus:outline-none"
              style={notch}
            >
              <span className={`block h-full w-full ${selected ? "bg-teal-300" : "bg-white/20"}`} style={notch}>
                <span className="flex h-full w-full items-center justify-center overflow-hidden bg-val-dark" style={notch}>
                  {c.swatch ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.swatch} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="block h-full w-full bg-gradient-to-br from-white/10 to-black/40" />
                  )}
                </span>
              </span>
              {selected && (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="h-2 w-2 rotate-45 bg-teal-200 shadow" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

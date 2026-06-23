"use client";

import { useState } from "react";
import type { CatalogSkin } from "@lib/store/catalog";
import { ItemPreviewModal } from "./ItemPreviewModal";
import { OwnedBadge } from "./OwnedBadge";

interface CatalogTileProps {
  readonly skin: CatalogSkin;
  readonly isFavorite: boolean;
  readonly owned?: boolean;
  readonly onToggle: (skin: CatalogSkin) => void;
}

/**
 * Browse/owned tile: click the art to preview (video when available); click the
 * heart to favorite. Shows an "Owned" badge when the player has the skin.
 */
export function CatalogTile({ skin, isFavorite, owned = false, onToggle }: CatalogTileProps) {
  const [previewing, setPreviewing] = useState(false);

  return (
    <article
      className="group relative rounded-lg bg-val-panel p-3 transition hover:ring-1 hover:ring-val-red"
      style={skin.tier ? { boxShadow: `inset 0 -2px 0 ${skin.tier.highlightColor}` } : undefined}
    >
      <button
        type="button"
        onClick={() => onToggle(skin)}
        aria-pressed={isFavorite}
        aria-label={`${isFavorite ? "Remove" : "Add"} ${skin.weaponName} ${skin.skinName} ${
          isFavorite ? "from" : "to"
        } favorites`}
        className="absolute right-2 top-2 z-10 rounded text-lg leading-none transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
      >
        <span className={isFavorite ? "text-val-red" : "text-val-mute"}>{isFavorite ? "♥" : "♡"}</span>
      </button>

      <button
        type="button"
        onClick={() => setPreviewing(true)}
        aria-label={`Preview ${skin.weaponName} ${skin.skinName}`}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
      >
        <div className="flex h-20 items-center justify-center">
          {skin.displayIcon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={skin.displayIcon} alt="" className="max-h-full object-contain transition group-hover:scale-105" />
          )}
        </div>
        <p className="mt-2 truncate text-[0.7rem] uppercase tracking-wide text-val-mute">{skin.weaponName}</p>
        <p className="truncate text-sm font-medium">{skin.skinName}</p>
        {owned && (
          <span className="mt-1 inline-block">
            <OwnedBadge />
          </span>
        )}
      </button>

      <ItemPreviewModal
        item={
          previewing
            ? {
                name: skin.skinName,
                displayIcon: skin.displayIcon,
                video: skin.video,
                levels: skin.levels,
                variants: skin.variants,
              }
            : null
        }
        onClose={() => setPreviewing(false)}
      />
    </article>
  );
}

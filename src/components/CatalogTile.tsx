"use client";

import type { CatalogSkin } from "@lib/store/catalog";

interface CatalogTileProps {
  readonly skin: CatalogSkin;
  readonly isFavorite: boolean;
  readonly onToggle: (skin: CatalogSkin) => void;
}

/** A browse-catalog tile with a keyboard-accessible favorite toggle (VSV-7). */
export function CatalogTile({ skin, isFavorite, onToggle }: CatalogTileProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle(skin)}
      aria-pressed={isFavorite}
      aria-label={`${isFavorite ? "Remove" : "Add"} ${skin.weaponName} ${skin.skinName} ${
        isFavorite ? "from" : "to"
      } favorites`}
      className="group relative flex flex-col rounded-lg bg-val-panel p-3 text-left transition hover:ring-1 hover:ring-val-red focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
      style={skin.tier ? { boxShadow: `inset 0 -2px 0 ${skin.tier.highlightColor}` } : undefined}
    >
      <span
        aria-hidden
        className={`absolute right-2 top-2 text-lg leading-none transition group-hover:scale-110 ${
          isFavorite ? "text-val-red" : "text-val-mute"
        }`}
      >
        {isFavorite ? "♥" : "♡"}
      </span>

      <div className="flex h-20 items-center justify-center">
        {skin.displayIcon && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={skin.displayIcon} alt="" className="max-h-full object-contain" />
        )}
      </div>

      <p className="mt-2 truncate text-[0.7rem] uppercase tracking-wide text-val-mute">{skin.weaponName}</p>
      <p className="truncate text-sm font-medium">{skin.skinName}</p>
    </button>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { type CatalogSkin, fetchCatalogCached, filterCatalog } from "@lib/store/catalog";
import { CatalogTile } from "@components/CatalogTile";
import { CatalogSkeleton } from "@components/Skeletons";

interface OwnedSkinsProps {
  readonly ownedLevelIds: ReadonlySet<string>;
  readonly favoriteIds: ReadonlySet<string>;
  readonly onToggle: (skin: CatalogSkin) => void;
}

type Status = "loading" | "ready" | "error";

/** The player's owned skins — click to preview (video), heart to favorite. */
export function OwnedSkins({ ownedLevelIds, favoriteIds, onToggle }: OwnedSkinsProps) {
  const [catalog, setCatalog] = useState<readonly CatalogSkin[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    setStatus("loading");
    fetchCatalogCached()
      .then((c) => {
        if (!active) return;
        setCatalog(c);
        setStatus("ready");
      })
      .catch(() => active && setStatus("error"));
    return () => {
      active = false;
    };
  }, []);

  const owned = useMemo(
    () => catalog.filter((s) => s.levelIds.some((l) => ownedLevelIds.has(l))),
    [catalog, ownedLevelIds],
  );
  const results = useMemo(() => filterCatalog(owned, query), [owned, query]);

  if (status === "loading") return <CatalogSkeleton />;

  if (status === "error") {
    return (
      <p className="rounded-lg bg-val-panel p-6 text-center text-sm text-val-mute">
        Couldn&apos;t load your collection. Refresh to try again.
      </p>
    );
  }

  if (owned.length === 0) {
    return (
      <p className="rounded-lg bg-val-panel p-6 text-center text-sm text-val-mute">
        No owned skins detected for this account.
      </p>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your skins…"
          aria-label="Search owned skins"
          className="min-w-[12rem] flex-1 rounded border border-white/10 bg-val-dark px-3 py-2 text-sm outline-none focus:border-val-red focus-visible:ring-1 focus-visible:ring-val-red"
        />
        <span className="text-sm text-val-mute">{owned.length} owned</span>
      </div>

      {results.length === 0 ? (
        <p className="rounded-lg bg-val-panel p-6 text-center text-sm text-val-mute">
          No owned skins match your search.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {results.map((skin) => (
            <CatalogTile
              key={skin.skinId}
              skin={skin}
              isFavorite={favoriteIds.has(skin.skinId)}
              owned
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </section>
  );
}

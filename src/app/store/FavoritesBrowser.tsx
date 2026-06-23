"use client";

import { useEffect, useMemo, useState } from "react";
import { type CatalogSkin, fetchCatalogCached, filterCatalog } from "@lib/store/catalog";
import { CatalogTile } from "@components/CatalogTile";
import { CatalogSkeleton } from "@components/Skeletons";

interface FavoritesBrowserProps {
  readonly favoriteIds: ReadonlySet<string>;
  readonly ownedLevelIds: ReadonlySet<string>;
  readonly onToggle: (skin: CatalogSkin) => void;
}

type Status = "loading" | "ready" | "error";

/** Browse the full skin catalog, search, preview, and favorite skins (VSV-7). */
export function FavoritesBrowser({ favoriteIds, ownedLevelIds, onToggle }: FavoritesBrowserProps) {
  const [catalog, setCatalog] = useState<readonly CatalogSkin[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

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

  const results = useMemo(() => {
    const filtered = filterCatalog(catalog, query);
    return favoritesOnly ? filtered.filter((s) => favoriteIds.has(s.skinId)) : filtered;
  }, [catalog, query, favoritesOnly, favoriteIds]);

  if (status === "loading") {
    return (
      <section className="space-y-4">
        <SearchBar disabled query={query} onQuery={setQuery} />
        <CatalogSkeleton />
      </section>
    );
  }

  if (status === "error") {
    return (
      <p className="rounded-lg bg-val-panel p-6 text-center text-sm text-val-mute">
        Couldn&apos;t load the skin catalog. Refresh to try again.
      </p>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar query={query} onQuery={setQuery} />
        <label className="flex items-center gap-2 text-sm text-val-mute">
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(e) => setFavoritesOnly(e.target.checked)}
            className="accent-val-red"
          />
          Favorites only ({favoriteIds.size})
        </label>
      </div>

      {results.length === 0 ? (
        <p className="rounded-lg bg-val-panel p-6 text-center text-sm text-val-mute">
          {favoritesOnly && favoriteIds.size === 0
            ? "No favorites yet — tap the heart on any skin to start watching for it."
            : "No skins match your search."}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {results.map((skin) => (
            <CatalogTile
              key={skin.skinId}
              skin={skin}
              isFavorite={favoriteIds.has(skin.skinId)}
              owned={skin.levelIds.some((l) => ownedLevelIds.has(l))}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function SearchBar({
  query,
  onQuery,
  disabled = false,
}: {
  readonly query: string;
  readonly onQuery: (q: string) => void;
  readonly disabled?: boolean;
}) {
  return (
    <input
      type="search"
      value={query}
      disabled={disabled}
      onChange={(e) => onQuery(e.target.value)}
      placeholder="Search skins or weapons…"
      aria-label="Search skins"
      className="min-w-[12rem] flex-1 rounded border border-white/10 bg-val-dark px-3 py-2 text-sm outline-none focus:border-val-red focus-visible:ring-1 focus-visible:ring-val-red"
    />
  );
}

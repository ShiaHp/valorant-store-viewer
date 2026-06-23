"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FavoriteSkin, NightMarketOffer, RiotSession, SkinOffer, Storefront } from "@lib/types";
import { clearSession, loadSession, saveSession } from "@lib/store/session";
import {
  addFavorite,
  favoriteFromOffer,
  favoritesInStore,
  loadFavorites,
  removeFavorite,
  saveFavorites,
} from "@lib/store/favorites";
import { type CatalogSkin, toFavorite } from "@lib/store/catalog";
import { fetchOwnedSkinLevels, fetchStorefront } from "@lib/store/storefront";
import { ensurePermission, notifyFavoritesInStore } from "@lib/store/notify";
import { SkinCard } from "@components/SkinCard";
import { BundleCard } from "@components/BundleCard";
import { NightMarketCard } from "@components/NightMarketCard";
import { CountdownPill } from "@components/CountdownPill";
import { AlertBanner } from "@components/AlertBanner";
import { BundleSkeleton, StoreSkeleton } from "@components/Skeletons";
import { LoginForm } from "./LoginForm";
import { FavoritesBrowser } from "./FavoritesBrowser";
import { OwnedSkins } from "./OwnedSkins";

type StoreStatus = "idle" | "loading" | "ready" | "error";
type View = "store" | "favorites" | "owned";

/** A daily reset can be far out; cap the refetch timer to avoid huge setTimeout values. */
const MAX_TIMER_MS = 6 * 60 * 60 * 1000;

export function StoreDashboard() {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<RiotSession | null>(null);
  const [favorites, setFavorites] = useState<readonly FavoriteSkin[]>([]);
  const [store, setStore] = useState<Storefront | null>(null);
  const [status, setStatus] = useState<StoreStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>("store");
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [ownedLevelIds, setOwnedLevelIds] = useState<ReadonlySet<string>>(new Set());

  // Restore a saved (non-expired) session on first mount — avoids SSR mismatch.
  useEffect(() => {
    const restored = loadSession();
    if (restored) {
      setSession(restored);
      setFavorites(loadFavorites(restored.puuid));
    }
    setHydrated(true);
  }, []);

  const loadStore = useCallback(
    async (active: RiotSession, currentFavorites: readonly FavoriteSkin[]) => {
      setStatus("loading");
      setError(null);
      try {
        const resolved = await fetchStorefront(active);
        setStore(resolved);
        setStatus("ready");
        setBannerDismissed(false);
        const matches = favoritesInStore(currentFavorites, resolved);
        if (matches.length > 0) {
          await ensurePermission();
          notifyFavoritesInStore(matches);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't load your store.");
        setStatus("error");
      }
    },
    [],
  );

  // Fetch the store whenever we have a session but no store loaded yet.
  useEffect(() => {
    if (session && status === "idle") void loadStore(session, favorites);
  }, [session, status, favorites, loadStore]);

  // Daily-reset tick: refetch when the daily timer elapses (while the app is open).
  const sessionRef = useRef(session);
  const favoritesRef = useRef(favorites);
  sessionRef.current = session;
  favoritesRef.current = favorites;
  useEffect(() => {
    if (status !== "ready" || !store) return;
    const ms = Math.min(MAX_TIMER_MS, Math.max(60, store.dailySecondsRemaining + 5) * 1000);
    const id = setTimeout(() => {
      if (sessionRef.current) void loadStore(sessionRef.current, favoritesRef.current);
    }, ms);
    return () => clearTimeout(id);
  }, [status, store, loadStore]);

  // Owned skin levels — powers the Owned tab and the "Owned" badges. Best-effort.
  useEffect(() => {
    if (!session) return;
    let active = true;
    fetchOwnedSkinLevels(session)
      .then((s) => active && setOwnedLevelIds(s))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [session]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.skinId)), [favorites]);
  const matches = useMemo(
    () => (store ? favoritesInStore(favorites, store) : []),
    [store, favorites],
  );

  function persistFavorites(next: readonly FavoriteSkin[]) {
    setFavorites(next);
    if (session) saveFavorites(session.puuid, next);
  }

  const toggleFavorite = useCallback(
    (fav: FavoriteSkin) => {
      const exists = favorites.some((f) => f.skinId === fav.skinId);
      persistFavorites(exists ? removeFavorite(favorites, fav.skinId) : addFavorite(favorites, fav));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [favorites, session],
  );

  const toggleFromOffer = useCallback(
    (offer: SkinOffer | NightMarketOffer) => toggleFavorite(favoriteFromOffer(offer, Date.now())),
    [toggleFavorite],
  );
  const toggleFromCatalog = useCallback(
    (skin: CatalogSkin) => toggleFavorite(toFavorite(skin, Date.now())),
    [toggleFavorite],
  );

  function handleAuthenticated(s: RiotSession) {
    saveSession(s);
    setSession(s);
    setFavorites(loadFavorites(s.puuid));
    setStatus("idle");
  }

  function handleSignOut() {
    clearSession();
    setSession(null);
    setStore(null);
    setStatus("idle");
    setView("store");
    setOwnedLevelIds(new Set());
  }

  if (!hydrated) return <div className="py-20 text-center text-val-mute">Loading…</div>;
  if (!session) return <LoginForm onAuthenticated={handleAuthenticated} />;

  return (
    <div className="space-y-6">
      <DashboardHeader
        shard={session.shard}
        view={view}
        onView={setView}
        onSignOut={handleSignOut}
        favoritesCount={favorites.length}
      />

      {!bannerDismissed && (
        <AlertBanner matches={matches} onDismiss={() => setBannerDismissed(true)} />
      )}

      {view === "favorites" ? (
        <FavoritesBrowser
          favoriteIds={favoriteIds}
          ownedLevelIds={ownedLevelIds}
          onToggle={toggleFromCatalog}
        />
      ) : view === "owned" ? (
        <OwnedSkins ownedLevelIds={ownedLevelIds} favoriteIds={favoriteIds} onToggle={toggleFromCatalog} />
      ) : (
        <StoreView
          status={status}
          store={store}
          error={error}
          favoriteIds={favoriteIds}
          onToggleOffer={toggleFromOffer}
          onRetry={() => session && loadStore(session, favorites)}
        />
      )}
    </div>
  );
}

function DashboardHeader({
  shard,
  view,
  onView,
  onSignOut,
  favoritesCount,
}: {
  readonly shard: string;
  readonly view: View;
  readonly onView: (v: View) => void;
  readonly onSignOut: () => void;
  readonly favoritesCount: number;
}) {
  const tab = (v: View, label: string) => (
    <button
      type="button"
      onClick={() => onView(v)}
      aria-current={view === v}
      className={`rounded px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red ${
        view === v ? "bg-val-red text-white" : "text-val-mute hover:text-val-ink"
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <nav className="flex items-center gap-1 rounded-lg bg-val-panel p-1">
        {tab("store", "Daily Store")}
        {tab("owned", "Owned")}
        {tab("favorites", `Favorites${favoritesCount ? ` (${favoritesCount})` : ""}`)}
      </nav>
      <div className="flex items-center gap-3 text-sm text-val-mute">
        <span className="uppercase tracking-wide">{shard}</span>
        <button
          type="button"
          onClick={onSignOut}
          className="rounded border border-white/10 px-3 py-1.5 transition hover:border-val-red hover:text-val-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}

function StoreView({
  status,
  store,
  error,
  favoriteIds,
  onToggleOffer,
  onRetry,
}: {
  readonly status: StoreStatus;
  readonly store: Storefront | null;
  readonly error: string | null;
  readonly favoriteIds: ReadonlySet<string>;
  readonly onToggleOffer: (offer: SkinOffer | NightMarketOffer) => void;
  readonly onRetry: () => void;
}) {
  if (status === "loading" || status === "idle") {
    return (
      <div className="space-y-8">
        <StoreSkeleton />
        <BundleSkeleton />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-lg bg-val-panel p-8 text-center">
        <p className="text-sm text-val-ink">{error ?? "Something went wrong."}</p>
        <p className="mt-1 text-xs text-val-mute">
          Your session may have expired (tokens last about an hour).
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded bg-val-red px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!store) return null;
  const empty = store.dailyOffers.length === 0 && store.bundles.length === 0;
  if (empty) {
    return (
      <p className="rounded-lg bg-val-panel p-8 text-center text-sm text-val-mute">
        Your store looks empty right now. Check back after the next daily reset.
      </p>
    );
  }

  return (
    <div className="space-y-10">
      {store.dailyOffers.length > 0 && (
        <section>
          <SectionHeader title="Daily Store" seconds={store.dailySecondsRemaining} />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {store.dailyOffers.map((offer) => (
              <SkinCard
                key={offer.offerId}
                offer={offer}
                isFavorite={favoriteIds.has(offer.skinId)}
                onToggleFavorite={onToggleOffer}
              />
            ))}
          </div>
        </section>
      )}

      {store.nightMarket && store.nightMarket.length > 0 && (
        <section>
          <h2 className="val-accent mb-4 font-display text-xl font-bold text-val-red">Night Market</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {store.nightMarket.map((offer) => (
              <NightMarketCard
                key={offer.offerId}
                offer={offer}
                isFavorite={favoriteIds.has(offer.skinId)}
                onToggleFavorite={onToggleOffer}
              />
            ))}
          </div>
        </section>
      )}

      {store.bundles.length > 0 && (
        <section className="space-y-4">
          <h2 className="val-accent font-display text-xl font-bold">Featured Bundles</h2>
          {store.bundles.map((bundle) => (
            <BundleCard key={bundle.bundleId} bundle={bundle} />
          ))}
        </section>
      )}
    </div>
  );
}

function SectionHeader({ title, seconds }: { readonly title: string; readonly seconds: number }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="val-accent font-display text-xl font-bold">{title}</h2>
      <CountdownPill secondsRemaining={seconds} />
    </div>
  );
}

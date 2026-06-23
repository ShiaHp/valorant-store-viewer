/** Loading skeletons for the store and catalog grids (VSV-10). */

function Pulse({ className = "" }: { readonly className?: string }) {
  return <div className={`animate-pulse rounded bg-val-panel ${className}`} />;
}

/** Four-up skeleton mirroring the daily store grid. */
export function StoreSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4" aria-hidden>
      {Array.from({ length: 4 }).map((_, i) => (
        <Pulse key={i} className="h-48" />
      ))}
    </div>
  );
}

/** A wide bundle banner skeleton. */
export function BundleSkeleton() {
  return <Pulse className="h-56 w-full" aria-hidden />;
}

/** Grid skeleton for the favorites browser. */
export function CatalogSkeleton({ count = 12 }: { readonly count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <Pulse key={i} className="h-36" />
      ))}
    </div>
  );
}

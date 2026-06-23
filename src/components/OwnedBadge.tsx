/** Small "Owned" marker for items the player already has in their collection. */
export function OwnedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-emerald-400">
      ✓ Owned
    </span>
  );
}

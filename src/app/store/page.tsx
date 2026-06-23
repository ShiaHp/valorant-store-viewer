import Link from "next/link";
import { StoreDashboard } from "./StoreDashboard";

/**
 * /store — the interactive dashboard (VSV-6). The page itself is a thin server
 * shell; all the stateful auth + store logic lives in the client StoreDashboard.
 */
export default function StorePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex items-center justify-between">
        <Link href="/" className="font-display text-lg font-bold">
          <span className="text-val-red">VALORANT</span> Store Viewer
        </Link>
        <span className="text-xs text-val-mute">Unofficial · not endorsed by Riot</span>
      </div>
      <StoreDashboard />
    </main>
  );
}

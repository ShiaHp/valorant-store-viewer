import Link from "next/link";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@lib/seo";

// Structured data (schema.org WebApplication) so search engines can render a
// rich result for the landing page.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

/**
 * Landing / shell. The interactive store dashboard is built in VSV-6 as a client
 * component; this page frames the app and links into it once auth + store proxy
 * land. Kept as a server component so the initial paint is fast.
 */
export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="val-accent mb-12">
        <p className="text-sm uppercase tracking-[0.3em] text-val-red">VALORANT</p>
        <h1 className="font-display text-4xl font-extrabold">Store Viewer</h1>
        <p className="mt-2 max-w-xl text-val-mute">
          See your daily store and featured bundles at a glance, favorite the skins you want, and
          get pinged the moment one shows up in shop. Your Riot credentials never leave your
          browser.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { title: "Daily Store", body: "Your four daily skin offers with prices and content tiers." },
          { title: "Featured Bundles", body: "What’s in the bundle, the total cost, and the countdown." },
          { title: "Favorites & Alerts", body: "Star skins you want — get notified when they appear." },
        ].map((f) => (
          <div key={f.title} className="rounded-lg bg-val-panel p-5">
            <h2 className="font-display text-lg font-semibold">{f.title}</h2>
            <p className="mt-2 text-sm text-val-mute">{f.body}</p>
          </div>
        ))}
      </section>

      <div className="mt-12">
        <Link
          href="/store"
          className="inline-block rounded bg-val-red px-6 py-3 font-semibold text-white transition hover:brightness-110"
        >
          Open my store →
        </Link>
        <p className="mt-3 text-xs text-val-mute">
          Sign in with your Riot account. This is an unofficial tool and is not endorsed by Riot
          Games.
        </p>
      </div>
    </main>
  );
}

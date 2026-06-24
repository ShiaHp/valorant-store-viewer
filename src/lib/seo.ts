/**
 * Single source of truth for public site metadata (SEO + social cards + footer
 * links). Swapping to a custom domain later is a one-line change here — set
 * `NEXT_PUBLIC_SITE_URL` in the environment, or edit the fallback below.
 */

const stripTrailingSlash = (url: string): string => url.replace(/\/+$/, "");

export const SITE_URL: string = stripTrailingSlash(
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://valorant-store-viewer.vercel.app",
);

export const SITE_NAME = "VALORANT Store Viewer";

export const SITE_TAGLINE = "See your daily store & featured bundles at a glance";

export const SITE_DESCRIPTION =
  "View your VALORANT daily store and featured bundles in the browser, favorite the skins you want, and get alerted the moment one shows up in shop. Unofficial, browser-only, your Riot credentials never leave your device.";

export const SITE_KEYWORDS: readonly string[] = [
  "VALORANT store",
  "VALORANT daily store",
  "VALORANT shop checker",
  "VALORANT bundles",
  "VALORANT skin alerts",
  "VALORANT store viewer",
  "VALORANT night market",
];

/**
 * Public GitHub repository. Note: the repo is currently private, so this link
 * 404s for visitors until it is made public.
 */
export const GITHUB_REPO_URL = "https://github.com/ShiaHp/valorant-store-viewer";

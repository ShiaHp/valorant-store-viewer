import type { FavoriteSkin } from "@lib/types";

/**
 * Web Notifications for "favorite skin in shop".
 *
 * Constraint (no backend): true push when the tab is closed is not possible in a
 * pure client app. v1 fires a notification when the app is open and a favorite is
 * detected in the store (on login + on the daily reset tick). A PWA + periodic
 * background sync is a documented stretch goal (see PRD §6 / BRAINSTORM).
 */

export async function ensurePermission(): Promise<NotificationPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) return "denied";
  if (Notification.permission === "default") return Notification.requestPermission();
  return Notification.permission;
}

export function notifyFavoritesInStore(matches: readonly FavoriteSkin[]): void {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted" || matches.length === 0) return;

  const title =
    matches.length === 1
      ? `${matches[0]!.skinName} is in your store!`
      : `${matches.length} favorited skins are in your store!`;
  const body = matches.map((m) => m.skinName).join(", ");

  new Notification(title, { body, icon: matches[0]?.displayIcon ?? undefined });
}

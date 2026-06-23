/** Display formatters for the store UI. Pure + unit-tested. */

/**
 * Format a remaining-seconds countdown as `Dd Hh Mm`, omitting leading zero
 * units (days shown only when ≥1 day; hours shown when ≥1 hour or any days).
 * Minutes are always shown. Negative input clamps to 0.
 */
export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(s / 86_400);
  const hours = Math.floor((s % 86_400) / 3_600);
  const minutes = Math.floor((s % 3_600) / 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (days > 0 || hours > 0) parts.push(`${hours}h`);
  parts.push(`${minutes}m`);
  return parts.join(" ");
}

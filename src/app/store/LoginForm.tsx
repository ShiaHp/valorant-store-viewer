"use client";

import { useState } from "react";
import type { RiotSession } from "@lib/types";
import { login } from "@lib/riot/auth";
import { RIOT_AUTHORIZE_URL } from "@lib/riot/endpoints";

interface LoginFormProps {
  readonly onAuthenticated: (session: RiotSession) => void;
}

type Stage = "start" | "paste";

const inputClass =
  "w-full resize-none rounded border border-white/10 bg-val-dark px-3 py-2 text-xs outline-none focus:border-val-red focus-visible:ring-1 focus-visible:ring-val-red";

/**
 * Riot OAuth sign-in. The user logs in on Riot's own page (their password never
 * touches this app), then pastes the redirect URL back here to complete login.
 */
export function LoginForm({ onAuthenticated }: LoginFormProps) {
  const [stage, setStage] = useState<Stage>("start");
  const [pastedUrl, setPastedUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function openRiotLogin() {
    setError(null);
    window.open(RIOT_AUTHORIZE_URL, "_blank", "noopener,noreferrer");
    setStage("paste");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pastedUrl.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await login(pastedUrl.trim());
      if (res.type === "success") onAuthenticated(res.session);
      else setError(res.message);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-xl bg-val-panel p-6">
      <h1 className="val-accent font-display text-2xl font-bold">Sign in with Riot</h1>
      <p className="mt-2 text-sm text-val-mute">
        You sign in on Riot&apos;s own login page — your password is never entered here or sent to
        this app. We only receive a short-lived access token.
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded border border-val-red/40 bg-val-red/10 px-3 py-2 text-sm text-val-red">
          {error}
        </p>
      )}

      {stage === "start" ? (
        <div className="mt-5 space-y-4">
          <button
            type="button"
            onClick={openRiotLogin}
            className="w-full rounded bg-val-red px-4 py-3 font-semibold text-white transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red"
          >
            Sign in with Riot →
          </button>
          <p className="text-xs leading-relaxed text-val-mute">
            A new tab opens for Riot login. After signing in you&apos;ll land on a{" "}
            <span className="text-val-ink">&ldquo;can&apos;t reach this page&rdquo;</span> screen —
            that&apos;s expected. Copy the full URL from its address bar and paste it back here.
          </p>
        </div>
      ) : (
        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <ol className="list-inside list-decimal space-y-1.5 rounded border border-white/10 bg-val-dark/60 p-4 text-xs leading-relaxed text-val-mute">
            <li>Finish signing in on the Riot tab.</li>
            <li>
              You&apos;ll see a <span className="text-val-ink">&ldquo;can&apos;t reach this page&rdquo;</span>{" "}
              error — that&apos;s normal.
            </li>
            <li>
              Copy the <span className="text-val-ink">entire URL</span> from the address bar and paste
              it below.
            </li>
          </ol>
          <div>
            <label htmlFor="redirect-url" className="mb-1 block text-xs uppercase tracking-wide text-val-mute">
              Redirect URL
            </label>
            <textarea
              id="redirect-url"
              rows={3}
              className={inputClass}
              placeholder="http://localhost/redirect#access_token=…"
              value={pastedUrl}
              onChange={(e) => setPastedUrl(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={busy || !pastedUrl.trim()}
            className="w-full rounded bg-val-red px-4 py-2 font-semibold text-white transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-val-red disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Completing sign-in…" : "Complete sign-in"}
          </button>
          <div className="flex items-center justify-between text-xs text-val-mute">
            <button type="button" onClick={openRiotLogin} className="hover:text-val-ink">
              Reopen Riot login
            </button>
            <button
              type="button"
              onClick={() => {
                setStage("start");
                setPastedUrl("");
                setError(null);
              }}
              className="hover:text-val-ink"
            >
              Start over
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

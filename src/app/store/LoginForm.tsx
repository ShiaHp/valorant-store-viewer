"use client";

import { useState } from "react";
import type { RiotSession, Shard } from "@lib/types";
import { login, submitMfa } from "@lib/riot/auth";

interface LoginFormProps {
  readonly onAuthenticated: (session: RiotSession) => void;
}

const SHARDS: readonly { readonly value: Shard; readonly label: string }[] = [
  { value: "na", label: "North America (NA)" },
  { value: "eu", label: "Europe (EU)" },
  { value: "ap", label: "Asia Pacific (AP)" },
  { value: "kr", label: "Korea (KR)" },
];

const inputClass =
  "w-full rounded border border-white/10 bg-val-dark px-3 py-2 text-sm outline-none focus:border-val-red focus-visible:ring-1 focus-visible:ring-val-red";

/** Sign-in form: username/password/region, then an MFA code step when required. */
export function LoginForm({ onAuthenticated }: LoginFormProps) {
  const [step, setStep] = useState<"creds" | "mfa">("creds");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [shard, setShard] = useState<Shard>("ap");
  const [code, setCode] = useState("");
  const [mfaEmail, setMfaEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleCreds(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await login({ username, password, shard });
      if (res.type === "success") onAuthenticated(res.session);
      else if (res.type === "multifactor") {
        setMfaEmail(res.email);
        setStep("mfa");
      } else setError(res.message);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleMfa(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await submitMfa(code);
      if (res.type === "success") onAuthenticated(res.session);
      else if (res.type === "multifactor") setError("Still need a code — check your email.");
      else setError(res.message);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm rounded-xl bg-val-panel p-6">
      <h1 className="val-accent font-display text-2xl font-bold">Sign in</h1>
      <p className="mt-2 text-sm text-val-mute">
        Use your Riot account. Credentials are sent only to Riot through our proxy and are never
        stored.
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded border border-val-red/40 bg-val-red/10 px-3 py-2 text-sm text-val-red">
          {error}
        </p>
      )}

      {step === "creds" ? (
        <form className="mt-5 space-y-4" onSubmit={handleCreds}>
          <div>
            <label htmlFor="username" className="mb-1 block text-xs uppercase tracking-wide text-val-mute">
              Riot username
            </label>
            <input
              id="username"
              className={inputClass}
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-xs uppercase tracking-wide text-val-mute">
              Password
            </label>
            <input
              id="password"
              type="password"
              className={inputClass}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="shard" className="mb-1 block text-xs uppercase tracking-wide text-val-mute">
              Region
            </label>
            <select id="shard" className={inputClass} value={shard} onChange={(e) => setShard(e.target.value as Shard)}>
              {SHARDS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <SubmitButton busy={busy}>{busy ? "Signing in…" : "Sign in"}</SubmitButton>
        </form>
      ) : (
        <form className="mt-5 space-y-4" onSubmit={handleMfa}>
          <p className="text-sm text-val-ink">
            Enter the verification code{mfaEmail ? ` sent to ${mfaEmail}` : ""}.
          </p>
          <div>
            <label htmlFor="code" className="mb-1 block text-xs uppercase tracking-wide text-val-mute">
              Verification code
            </label>
            <input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              className={inputClass}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>
          <SubmitButton busy={busy}>{busy ? "Verifying…" : "Verify"}</SubmitButton>
          <button
            type="button"
            className="w-full text-center text-xs text-val-mute hover:text-val-ink"
            onClick={() => {
              setStep("creds");
              setError(null);
              setCode("");
            }}
          >
            ← Back
          </button>
        </form>
      )}
    </div>
  );
}

function SubmitButton({ busy, children }: { readonly busy: boolean; readonly children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="w-full rounded bg-val-red px-4 py-2 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

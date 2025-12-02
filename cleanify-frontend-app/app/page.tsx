"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    // Mock authentication logic: always succeed for now.
    try {
      setLoading(true);
      // Simulate a tiny network delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // In the real app, we'd store auth state here.
      // For now: redirect owner to their dashboard.
      router.push("/owner");
    } catch (err) {
      console.error(err);
      setError("Failed to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50 flex items-center justify-center px-4 py-8">
      <div className="relative w-full max-w-md rounded-[32px] border border-slate-800/80 bg-slate-950/90 shadow-[0_40px_90px_rgba(0,0,0,0.9)] backdrop-blur-2xl flex flex-col overflow-hidden">
        {/* Phone notch / sensor bar */}
        <div className="pointer-events-none absolute left-1/2 top-2 h-1.5 w-24 -translate-x-1/2 rounded-full bg-slate-700/80" />

        {/* Header */}
        <header className="pt-5 px-4 pb-3 border-b border-slate-800/80 bg-gradient-to-b from-slate-900/70 to-slate-950/40">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center rounded-2xl border border-slate-700/70 bg-slate-900/80 px-2 py-[3px]">
                <span className="mr-1 h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.9)]" />
                <span className="text-[9px] font-medium tracking-[0.18em] uppercase text-slate-300">
                  Cleanify 2027
                </span>
              </div>
              <h1 className="mt-2 text-sm font-semibold tracking-tight text-white">
                Welcome to Cleanify OS
              </h1>
              <p className="text-[10px] text-slate-400">
                Central hub for Owners and Cleaners. One source of truth.
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="rounded-full border border-sky-400/70 bg-sky-500/10 px-2 py-[2px] text-[10px] font-semibold text-sky-300">
                Auth Gate
              </span>
              <span className="text-[9px] text-slate-500">
                Mock login · v0.1
              </span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto px-4 py-4">
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-4">
            <p className="mb-3 text-[11px] text-slate-300">
              Sign in to access the{" "}
              <span className="font-semibold text-sky-300">
                Owner dashboard
              </span>{" "}
              and manage leads, schedule and cashflow.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-[11px] font-medium text-slate-200"
                >
                  Work email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 px-3 py-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/80 focus:border-sky-500/80"
                  placeholder="owner@cleanify.com"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-[11px] font-medium text-slate-200"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 px-3 py-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/80 focus:border-sky-500/80"
                  placeholder="••••••••"
                />
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Mock login: any email/password will redirect to the Owner
                  dashboard.
                </p>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/60 bg-rose-900/30 px-3 py-2 text-[11px] text-rose-100">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-sky-500 px-3 py-2 text-[11px] font-semibold text-white shadow-[0_18px_40px_rgba(56,189,248,0.75)] transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in to Owner Dashboard"}
              </button>
            </form>
          </div>

          <div className="mt-4 space-y-1 text-[10px] text-slate-500">
            <p>
              This is a{" "}
              <span className="text-slate-300 font-semibold">
                front-door Auth Gate
              </span>{" "}
              for the App Router. Real RBAC rules are handled inside the
              /login and /owner layouts.
            </p>
            <p>
              Future behavior: detect existing session and skip this step,
              routing directly to the correct role dashboard.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

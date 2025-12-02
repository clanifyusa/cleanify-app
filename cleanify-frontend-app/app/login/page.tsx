"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type UserRole = "OWNER" | "CLEANER" | "PENDING";

interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

/**
 * Mock login function simulating an API call.
 * Returns a full User object with role: OWNER | CLEANER | PENDING
 */
async function handleLogin(email: string, password: string): Promise<User> {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 600));

  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmail === "owner@cleanify.com") {
    return {
      id: 1,
      name: "Cleanify Owner",
      email: normalizedEmail,
      role: "OWNER",
    };
  }

  if (normalizedEmail === "cleaner@cleanify.com") {
    return {
      id: 2,
      name: "Cleanify Cleaner",
      email: normalizedEmail,
      role: "CLEANER",
    };
  }

  if (normalizedEmail === "new@cleanify.com") {
    return {
      id: 3,
      name: "New Staff Member",
      email: normalizedEmail,
      role: "PENDING",
    };
  }

  // Any other email = invalid credentials (for now)
  throw new Error("Invalid credentials. Use owner@cleanify.com, cleaner@cleanify.com or new@cleanify.com.");
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setPendingMessage(null);

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    setLoading(true);
    try {
      const user = await handleLogin(email, password);

      if (user.role === "OWNER") {
        router.push("/owner");
        return;
      }

      if (user.role === "CLEANER") {
        router.push("/cleaner/today");
        return;
      }

      if (user.role === "PENDING") {
        setPendingMessage("Account pending owner approval.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Brand / Header */}
        <div className="mb-6 text-center">
          <div className="inline-flex items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/80 px-3 py-1.5 shadow-[0_18px_45px_rgba(15,23,42,0.9)]">
            <span className="mr-2 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.9)]" />
            <span className="text-[10px] font-medium tracking-[0.18em] uppercase text-slate-300">
              Cleanify 2027
            </span>
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-white">
            Sign in to Cleanify OS
          </h1>
          <p className="mt-1 text-[11px] text-slate-400">
            Role-based access for Owners & Cleaners. One workspace, same data.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 backdrop-blur-2xl px-5 py-6 shadow-[0_24px_60px_rgba(15,23,42,0.95)]">
          {/* Info about test accounts */}
          <div className="mb-4 rounded-2xl border border-slate-700/70 bg-slate-900/80 px-3 py-2">
            <p className="text-[10px] font-medium text-slate-200 mb-1">
              Quick test accounts:
            </p>
            <ul className="space-y-0.5 text-[10px] text-slate-400">
              <li>
                <span className="font-semibold text-emerald-300">Owner</span>:{" "}
                owner@cleanify.com
              </li>
              <li>
                <span className="font-semibold text-sky-300">Cleaner</span>:{" "}
                cleaner@cleanify.com
              </li>
              <li>
                <span className="font-semibold text-amber-300">Pending</span>:{" "}
                new@cleanify.com
              </li>
            </ul>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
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
                className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 px-3 py-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/80 focus:border-fuchsia-500/80"
                placeholder="you@cleanify.com"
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
                className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 px-3 py-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/80 focus:border-fuchsia-500/80"
                placeholder="••••••••"
              />
              <p className="mt-0.5 text-[10px] text-slate-500">
                For now any password works with the test emails.
              </p>
            </div>

            {pendingMessage && (
              <div className="rounded-xl border border-amber-400/60 bg-amber-900/20 px-3 py-2 text-[11px] text-amber-100">
                {pendingMessage}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-500/60 bg-rose-900/30 px-3 py-2 text-[11px] text-rose-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-fuchsia-500 px-3 py-2 text-[11px] font-semibold text-white shadow-[0_16px_40px_rgba(217,70,239,0.7)] transition hover:bg-fuchsia-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          {/* Footer actions */}
          <div className="mt-4 flex flex-col gap-2 text-[10px] text-slate-400">
            <div className="flex items-center justify-between">
              <span>New staff member?</span>
              <Link
                href="/signup"
                className="font-semibold text-emerald-300 hover:text-emerald-200"
              >
                Create New Staff Account →
              </Link>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">
                Having trouble signing in?
              </span>
              <button
                type="button"
                className="text-sky-300 hover:text-sky-200"
              >
                Contact the owner
              </button>
            </div>
          </div>
        </div>

        {/* Subtle footer */}
        <p className="mt-4 text-center text-[10px] text-slate-500">
          Cleanify OS · Internal tool for USA operations · v0.1 RBAC
        </p>
      </div>
    </div>
  );
}

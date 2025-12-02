"use client";

import Link from "next/link";

export default function CleanerHomePage() {
  return (
    <div className="space-y-4">
      {/* HERO */}
      <section className="rounded-3xl bg-gradient-to-r from-[#020617] via-[#0F172A] to-[#4F46E5] px-4 py-4 shadow-[0_22px_50px_rgba(15,23,42,0.95)] text-slate-50">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Cleaner · Home
        </p>
        <h2 className="text-sm font-semibold mt-1">
          See your day, past jobs and earnings.
        </h2>
        <p className="text-[11px] mt-1 text-slate-300">
          Start on Today, finish jobs from the job screen, and use History to
          check how much you earned.
        </p>

        <div className="mt-3 flex items-center gap-2">
          <Link
            href="/cleaners/mock-today"
            className="inline-flex items-center justify-center rounded-2xl bg-slate-50 text-slate-950 text-xs font-semibold px-4 h-9 shadow-[0_12px_26px_rgba(15,23,42,0.9)] hover:scale-[1.02] active:scale-[0.98] transition-transform"
          >
            Open Today view
          </Link>
          <Link
            href="/cleaners/history"
            className="text-[11px] font-semibold underline underline-offset-2 text-slate-100/90"
          >
            Open History & earnings
          </Link>
        </div>
      </section>

      {/* QUICK SUMMARY */}
      <section className="grid grid-cols-3 gap-3 text-[11px]">
        <div className="rounded-2xl bg-slate-950/90 border border-slate-800 px-3 py-2 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-semibold">
              Focus
            </span>
            <span className="h-4 w-4 rounded-full bg-gradient-to-br from-sky-500 to-cyan-400" />
          </div>
          <div className="mt-1 text-[12px] font-semibold text-slate-50">
            Start on Today
          </div>
          <div className="mt-1 text-[10px] text-slate-500">
            One screen for all jobs assigned today.
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950/90 border border-emerald-700/70 px-3 py-2 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-emerald-300 font-semibold">
              Earnings
            </span>
            <span className="h-4 w-4 rounded-full bg-gradient-to-br from-emerald-400 to-lime-300" />
          </div>
          <div className="mt-1 text-[12px] font-semibold text-slate-50">
            Check History
          </div>
          <div className="mt-1 text-[10px] text-slate-500">
            See recent jobs and how much you earned.
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950/90 border border-slate-700 px-3 py-2 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-300 font-semibold">
              Profile
            </span>
            <span className="h-4 w-4 rounded-full bg-gradient-to-br from-slate-300 to-slate-500" />
          </div>
          <div className="mt-1 text-[12px] font-semibold text-slate-50">
            Coming soon
          </div>
          <div className="mt-1 text-[10px] text-slate-500">
            Future place for cleaner profile and settings.
          </div>
        </div>
      </section>

      {/* NAV CARDS */}
      <section className="space-y-3">
        {/* Today card */}
        <Link href="/cleaners/mock-today" className="block group">
          <div className="rounded-3xl bg-slate-950/95 border border-slate-800 px-4 py-3 flex gap-3 shadow-[0_18px_40px_rgba(15,23,42,0.9)] transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-[0_22px_50px_rgba(15,23,42,0.95)] group-active:scale-[0.99]">
            <div className="mt-1">
              <div className="h-8 w-8 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center">
                <div className="h-3 w-3 rounded-[8px] bg-slate-950/90" />
              </div>
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-50">
                  Today
                </p>
                <span className="text-[10px] text-sky-300 font-medium">
                  Jobs for this day
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                See all jobs assigned today in one place. Tap a card to open the
                job detail with access info and checklist.
              </p>
            </div>
          </div>
        </Link>

        {/* History card */}
        <Link href="/cleaners/history" className="block group">
          <div className="rounded-3xl bg-slate-950/95 border border-emerald-700/70 px-4 py-3 flex gap-3 shadow-[0_18px_40px_rgba(15,23,42,0.9)] transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-[0_22px_50px_rgba(16,185,129,0.75)] group-active:scale-[0.99]">
            <div className="mt-1">
              <div className="h-8 w-8 rounded-2xl bg-gradient-to-br from-emerald-400 to-lime-300 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-slate-950/90" />
              </div>
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-50">
                  History & earnings
                </p>
                <span className="text-[10px] text-emerald-200 font-medium">
                  Past jobs
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Review recent jobs, see how much you earned and quickly scan
                which ones were completed, cancelled or no-show.
              </p>
            </div>
          </div>
        </Link>

        {/* Placeholder profile card */}
        <div className="block">
          <div className="rounded-3xl bg-slate-950/95 border border-slate-800 px-4 py-3 flex gap-3 opacity-80">
            <div className="mt-1">
              <div className="h-8 w-8 rounded-2xl bg-gradient-to-br from-slate-300 to-slate-500 flex items-center justify-center">
                <div className="h-3 w-3 rounded-sm bg-slate-950/90" />
              </div>
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-50">
                  Profile & settings
                </p>
                <span className="text-[10px] text-slate-400 font-medium">
                  Coming soon
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Future screen for cleaner profile, preferred language and
                notification settings.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

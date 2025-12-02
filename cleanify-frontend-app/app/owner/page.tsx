'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface QuickAction {
  title: string;
  subtitle: string;
  href?: string;
  disabled?: boolean;
}

interface NavItem {
  label: string;
  short: string;
  href?: string;
  disabled?: boolean;
}

const quickActions: QuickAction[] = [
  {
    title: 'GPS Route',
    subtitle: 'Today route (mock for now)',
    href: '/cleaner/today', // usa a tela do cleaner como rota do dia
  },
  {
    title: 'Schedule',
    subtitle: 'Day / week view',
    href: '/cleaner/today', // depois trocamos para um /owner/schedule
  },
  {
    title: 'Clients',
    subtitle: 'CRM & history',
    href: '/owner/clients',
  },
  {
    title: 'New Quote',
    subtitle: 'On-site Smart pricing',
    href: '/owner/quotes/new',
  },
  {
    title: 'New Lead',
    subtitle: 'Thumbtack / phone leads',
    href: '/owner/leads/new',
  },
  {
    title: 'Support',
    subtitle: 'Teams & issues (soon)',
    disabled: true,
  },
];

const navItems: NavItem[] = [
  { label: 'Home', short: 'H', href: '/owner' },
  // por enquanto leva direto para a tela de novo lead
  { label: 'Leads', short: 'L', href: '/owner/leads/new' },
  { label: 'Schedule', short: 'S', href: '/cleaner/today' },
  { label: 'Clients', short: 'C', href: '/owner/clients' },
  // Finances ainda não existe → deixo desativado
  { label: 'Finances', short: 'F', disabled: true },
];

const OwnerConsolePage: React.FC = () => {
  const pathname = usePathname();

  const formatToday = () => {
    const d = new Date();
    return d.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50 px-4 py-6">
      <div className="w-full max-w-md rounded-[40px] border border-slate-800 bg-slate-950/95 shadow-[0_24px_80px_rgba(0,0,0,0.9)] overflow-hidden relative">
        {/* phone bezel */}
        <div className="flex justify-center pt-3">
          <div className="h-1 w-24 rounded-full bg-slate-700" />
        </div>

        <div className="px-5 pt-3 pb-4 max-h-[640px] overflow-y-auto">
          {/* top tag */}
          <div className="flex items-center justify-between text-[10px] mb-2">
            <span className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-slate-200 border border-slate-700">
              CLEANIFY 2027
            </span>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-300 border border-emerald-500/40">
              OWNER
            </span>
          </div>

          {/* main header */}
          <section className="mb-4">
            <h1 className="text-[15px] font-semibold text-slate-50">
              Owner Console
            </h1>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Control leads, schedule, teams and cashflow in one place.
            </p>
          </section>

          {/* today block */}
          <section className="mb-4 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 px-4 py-3">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="text-[11px] font-semibold text-slate-300">
                  CLEANIFY OWNER
                </div>
                <div className="text-[13px] font-semibold text-slate-50">
                  Today&apos;s console
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold text-emerald-300 border border-emerald-500/40">
                RBAC · Full access
              </span>
            </div>

            <p className="text-[11px] text-slate-400">
              {formatToday()} · overview of jobs, route and quotes.
            </p>

            {/* small stats */}
            <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
              <div className="rounded-2xl bg-slate-950/70 border border-slate-800 px-3 py-2">
                <div className="text-[10px] text-slate-400">Jobs today</div>
                <div className="text-[15px] font-semibold text-slate-50">
                  3
                </div>
                <div className="text-[10px] text-slate-500">
                  All on schedule
                </div>
              </div>
              <div className="rounded-2xl bg-slate-950/70 border border-slate-800 px-3 py-2">
                <div className="text-[10px] text-slate-400">
                  Active cleaners
                </div>
                <div className="text-[15px] font-semibold text-slate-50">
                  4
                </div>
                <div className="text-[10px] text-slate-500">2 teams</div>
              </div>
              <div className="rounded-2xl bg-slate-950/70 border border-slate-800 px-3 py-2">
                <div className="text-[10px] text-slate-400">
                  On-time rate
                </div>
                <div className="text-[15px] font-semibold text-emerald-300">
                  96%
                </div>
                <div className="text-[10px] text-slate-500">
                  last 30 days
                </div>
              </div>
            </div>

            {/* main CTAs */}
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                className="flex-1 rounded-full bg-slate-900 px-3 py-2 text-[11px] font-semibold text-slate-200 border border-slate-700"
                disabled
              >
                Payouts (soon)
              </button>
              <Link
                href="/owner/quotes/new"
                className="flex-1 rounded-full bg-violet-500 px-3 py-2 text-[11px] font-semibold text-slate-50 text-center shadow-md shadow-violet-500/40 hover:bg-violet-400 transition"
              >
                New Job / Quote
              </Link>
            </div>
          </section>

          {/* quick actions */}
          <section className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[12px] font-semibold text-slate-100">
                Quick actions
              </h2>
              <span className="text-[11px] text-slate-500">See all</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              {quickActions.map((qa) => {
                const content = (
                  <div className="rounded-2xl bg-slate-950/80 border border-slate-800 px-3 py-3 flex flex-col justify-between hover:border-emerald-500/50 hover:bg-slate-900/90 transition">
                    <div className="mb-1 text-[20px]">⬤</div>
                    <div>
                      <div className="text-[12px] font-semibold text-slate-50">
                        {qa.title}
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-400">
                        {qa.subtitle}
                      </div>
                    </div>
                  </div>
                );

                if (qa.disabled || !qa.href) {
                  return (
                    <button
                      key={qa.title}
                      type="button"
                      disabled
                      className="opacity-50 cursor-not-allowed"
                    >
                      {content}
                    </button>
                  );
                }

                return (
                  <Link key={qa.title} href={qa.href}>
                    {content}
                  </Link>
                );
              })}
            </div>
          </section>

          {/* today's route mock (visually igual ao figma) */}
          <section className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[12px] font-semibold text-slate-100">
                Today&apos;s route
              </h2>
              <Link
                href="/cleaner/today"
                className="text-[11px] text-emerald-300 hover:text-emerald-200"
              >
                View map →
              </Link>
            </div>
            <p className="text-[10px] text-slate-500 mb-2">
              Tap any stop to open GPS directions (future integration).
            </p>

            <div className="space-y-2 text-[11px]">
              {[
                {
                  name: 'Airbnb – Decatur',
                  city: 'Decatur, GA',
                  time: '08:30',
                },
                {
                  name: 'Fawn Ln Owner',
                  city: 'Smyrna, GA',
                  time: '11:00',
                },
                {
                  name: 'Douglasville Client',
                  city: 'Douglasville, GA',
                  time: '14:00',
                },
              ].map((job) => (
                <button
                  key={job.name}
                  type="button"
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950/90 px-3 py-2 flex items-center justify-between hover:border-emerald-500/60 hover:bg-slate-900/90 transition"
                >
                  <div className="flex flex-col items-start">
                    <span className="text-[12px] font-semibold text-slate-50">
                      {job.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {job.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-300">
                      {job.time}
                    </span>
                    <span className="rounded-full border border-sky-500/60 bg-sky-500/10 px-2 py-0.5 text-[10px] text-sky-200">
                      GPS
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <p className="mt-2 text-[10px] text-slate-500">
            Cleanify Route Brain will later sync jobs, GPS and calendar to avoid
            bad routes or overbooked days. For now, you can use the quick
            actions above to create leads, clients and quotes.
          </p>
        </div>

        {/* bottom nav */}
        <nav className="border-t border-slate-800 bg-slate-950/95 px-4 py-2 flex items-center justify-between text-[10px]">
          {navItems.map((item) => {
            const isActive =
              item.href && (pathname === item.href || pathname?.startsWith(item.href));
            const base =
              'flex flex-col items-center gap-0.5 flex-1 py-1 rounded-full';

            if (item.disabled || !item.href) {
              return (
                <button
                  key={item.label}
                  type="button"
                  disabled
                  className={`${base} text-slate-600 cursor-not-allowed`}
                >
                  <span className="w-6 h-6 flex items-center justify-center rounded-full bg-slate-900 border border-slate-700 text-[11px]">
                    {item.short}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`${base} ${
                  isActive
                    ? 'text-emerald-300'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <span
                  className={`w-6 h-6 flex items-center justify-center rounded-full border text-[11px] ${
                    isActive
                      ? 'bg-emerald-500/20 border-emerald-400'
                      : 'bg-slate-900 border-slate-700'
                  }`}
                >
                  {item.short}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default OwnerConsolePage;

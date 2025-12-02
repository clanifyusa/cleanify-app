'use client';

import React from 'react';
import Link from 'next/link';

interface ActionCardProps {
  title: string;
  description: string;
  href: string;
  accent?: 'green' | 'blue' | 'purple' | 'orange';
  badge?: string;
}

const accentClasses: Record<
  NonNullable<ActionCardProps['accent']>,
  string
> = {
  green:
    'border-emerald-500/60 bg-emerald-500/10 hover:bg-emerald-500/20 shadow-emerald-500/20',
  blue:
    'border-sky-500/60 bg-sky-500/10 hover:bg-sky-500/20 shadow-sky-500/20',
  purple:
    'border-violet-500/60 bg-violet-500/10 hover:bg-violet-500/20 shadow-violet-500/20',
  orange:
    'border-amber-500/60 bg-amber-500/10 hover:bg-amber-500/20 shadow-amber-500/20',
};

const ActionCard: React.FC<ActionCardProps> = ({
  title,
  description,
  href,
  accent = 'green',
  badge,
}) => {
  const accentClass = accentClasses[accent];

  return (
    <Link
      href={href}
      className={`flex flex-col justify-between rounded-2xl border px-3 py-3 text-left text-xs text-slate-100 shadow-md transition ${accentClass}`}
    >
      <div>
        <div className="flex items-center justify-between gap-1">
          <span className="text-[13px] font-semibold">{title}</span>
          {badge && (
            <span className="rounded-full bg-slate-950/80 px-2 py-0.5 text-[9px] font-semibold text-slate-100/90">
              {badge}
            </span>
          )}
        </div>
        <p className="mt-1 text-[11px] text-slate-100/80">{description}</p>
      </div>
      <div className="mt-2 text-[10px] text-slate-100/80 opacity-80">
        Tap to open →
      </div>
    </Link>
  );
};

const OwnerHomePage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 text-slate-50 px-4 py-6">
      <div className="w-full max-w-md rounded-[32px] border border-slate-800 bg-slate-950/90 shadow-[0_20px_60px_rgba(0,0,0,0.85)] relative overflow-hidden">
        {/* phone bezel */}
        <div className="flex justify-center pt-3">
          <div className="h-1 w-24 rounded-full bg-slate-700" />
        </div>

        <div className="px-5 pt-3 pb-6 max-h-[640px] overflow-y-auto">
          {/* header */}
          <header className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h1 className="text-base font-semibold text-slate-50">
                Owner Hub
              </h1>
              <p className="text-[11px] text-slate-400">
                Fast actions for leads, clients, quotes and cleaner.
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold text-emerald-300">
              Cleanify 2027
            </span>
          </header>

          {/* today focus */}
          <section className="mb-4 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-slate-950 px-3 py-3 text-[11px]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold text-slate-200">
                  Today&apos;s flow
                </div>
                <p className="text-[11px] text-slate-400">
                  1) Capture lead → 2) Create client → 3) On-site quote →
                  4) Save and send.
                </p>
              </div>
            </div>
          </section>

          {/* grid actions */}
          <section className="grid grid-cols-2 gap-3 text-xs">
            {/* Leads / Smart quote */}
            <ActionCard
              title="New Lead (Smart Quote)"
              description="Thumbtack or phone leads. Capture basics and get an instant price."
              href="/owner/leads/new"
              accent="blue"
              badge="Step 1"
            />
            {/* New client */}
            <ActionCard
              title="New Client"
              description="Add client + property. Use legacy toggle for old recurring houses."
              href="/owner/clients/new"
              accent="green"
              badge="Step 2"
            />
            {/* Clients list */}
            <ActionCard
              title="Clients"
              description="Open a client, then tap New Quote for this client/property."
              href="/owner/clients"
              accent="purple"
            />
            {/* On-site quote */}
            <ActionCard
              title="On-site Quote"
              description="Use at the house: structure, price, breakdown, text/email/WhatsApp."
              href="/owner/quotes/new"
              accent="orange"
              badge="On-site"
            />
            {/* Quotes list */}
            <ActionCard
              title="Quotes"
              description="See all quotes you saved in the app. Filter by status and client."
              href="/owner/quotes"
              accent="green"
            />
            {/* Cleaner today */}
            <ActionCard
              title="Cleaner Today"
              description="Cleaner schedule view: today’s houses, quote visits and checklists."
              href="/cleaner/today"
              accent="blue"
            />
          </section>

          {/* footer hint */}
          <p className="mt-4 text-[10px] text-slate-500 text-center">
            Tip: pin this screen (/owner/home) on your phone and start your
            day here.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OwnerHomePage;

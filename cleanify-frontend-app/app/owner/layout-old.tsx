import type { ReactNode } from "react";
import Link from "next/link";

type OwnerLayoutProps = {
  children: ReactNode;
};

const ownerNavItems = [
  { href: "/owner", label: "Home" },
  { href: "/owner/leads", label: "Leads" },
  { href: "/owner/schedule", label: "Schedule" },
  { href: "/owner/clients", label: "Clients" },
  { href: "/owner/finances", label: "Finances" },
];

function PhoneFrame({
  header,
  children,
  bottomNav,
}: {
  header: ReactNode;
  children: ReactNode;
  bottomNav: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50 flex items-center justify-center px-4 py-6">
      <div className="relative w-full max-w-md rounded-[32px] border border-slate-800/80 bg-slate-950/85 shadow-[0_35px_90px_rgba(0,0,0,0.9)] backdrop-blur-2xl flex flex-col overflow-hidden">
        {/* Phone notch / sensor bar */}
        <div className="pointer-events-none absolute left-1/2 top-2 h-1.5 w-24 -translate-x-1/2 rounded-full bg-slate-700/80" />

        {/* Header */}
        <div className="pt-5 px-4 pb-3 border-b border-slate-800/80 bg-gradient-to-b from-slate-900/60 to-slate-950/40">
          {header}
        </div>

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto px-4 py-3">
          {children}
        </main>

        {/* Bottom navigation */}
        <div className="border-t border-slate-800/80 bg-slate-950/95">
          {bottomNav}
        </div>
      </div>
    </div>
  );
}

export default function OwnerLayout({ children }: OwnerLayoutProps) {
  const header = (
    <div className="flex items-center justify-between gap-2">
      <div>
        <div className="inline-flex items-center rounded-2xl border border-slate-700/70 bg-slate-900/80 px-2 py-[3px]">
          <span className="mr-1 h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.9)]" />
          <span className="text-[9px] font-medium tracking-[0.18em] uppercase text-slate-300">
            Cleanify 2027
          </span>
        </div>
        <h1 className="mt-2 text-sm font-semibold tracking-tight text-white">
          Owner Console
        </h1>
        <p className="text-[10px] text-slate-400">
          Control leads, schedule, teams and cashflow in one place.
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="rounded-full border border-emerald-400/70 bg-emerald-500/10 px-2 py-[2px] text-[10px] font-semibold text-emerald-300">
          OWNER
        </span>
        <span className="text-[9px] text-slate-500">
          RBAC · Full access
        </span>
      </div>
    </div>
  );

  const bottomNav = (
    <nav
      className="flex items-center justify-between px-4 py-2.5 text-[10px]"
      aria-label="Owner main navigation"
    >
      {ownerNavItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="group flex flex-1 flex-col items-center gap-0.5"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-2xl border border-slate-700/80 bg-slate-900/80 text-[10px] font-semibold text-slate-200 group-hover:border-fuchsia-500/70 group-hover:text-fuchsia-300 transition-colors">
            {item.label[0]}
          </span>
          <span className="text-[9px] text-slate-400 group-hover:text-slate-100 transition-colors">
            {item.label}
          </span>
        </Link>
      ))}
    </nav>
  );

  return (
    <PhoneFrame header={header} bottomNav={bottomNav}>
      {children}
    </PhoneFrame>
  );
}

export default function FinancesPage() {
  return (
    <div className="flex flex-col gap-4 pb-6">
      <header>
        <h1 className="text-[15px] font-semibold text-slate-50">
          Finances (owner)
        </h1>
        <p className="text-[11px] text-slate-400">
          High-level payouts, revenue and cleaner pay. Detailed finance brain
          will be added here.
        </p>
      </header>

      <div className="rounded-2xl bg-slate-900/80 p-4 ring-1 ring-slate-700/70">
        <p className="text-[12px] font-medium text-slate-100">
          Coming soon
        </p>
        <p className="mt-1 text-[11px] text-slate-400">
          For now this is only a placeholder so the menu doesn’t feel broken
          when you tap “Finances”.
        </p>
      </div>
    </div>
  );
}

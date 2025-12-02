"use client";

import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = "http://localhost:4000";

type HistoryJobStatus = "Completed" | "Cancelled" | "NoShow";

type HistoryJob = {
  id: number;
  dateISO: string;
  status: HistoryJobStatus;
  propertyLabel: string;
  city: string | null;
  amountCents: number;
  serviceTypeLabel: string;
};

type HistorySummary = {
  weekLabel: string;
  totalEarningsCents: number;
  jobsCompleted: number;
  jobsCancelled: number;
};

type CleanerHistoryResponse = {
  summary: HistorySummary;
  jobs: HistoryJob[];
};

const SAMPLE_HISTORY: CleanerHistoryResponse = {
  summary: {
    weekLabel: "This week",
    totalEarningsCents: 54000,
    jobsCompleted: 6,
    jobsCancelled: 1,
  },
  jobs: [
    {
      id: 801,
      dateISO: "2025-11-21",
      status: "Completed",
      propertyLabel: "Airbnb #1 · Miami, FL",
      city: "Miami",
      amountCents: 9000,
      serviceTypeLabel: "Standard clean",
    },
    {
      id: 802,
      dateISO: "2025-11-21",
      status: "Completed",
      propertyLabel: "Lake House · Orlando, FL",
      city: "Orlando",
      amountCents: 12000,
      serviceTypeLabel: "Deep clean",
    },
    {
      id: 803,
      dateISO: "2025-11-20",
      status: "Completed",
      propertyLabel: "Condo #502 · Tampa, FL",
      city: "Tampa",
      amountCents: 8000,
      serviceTypeLabel: "Standard clean",
    },
    {
      id: 804,
      dateISO: "2025-11-19",
      status: "NoShow",
      propertyLabel: "Townhouse · Miami, FL",
      city: "Miami",
      amountCents: 3000,
      serviceTypeLabel: "No-show fee",
    },
    {
      id: 805,
      dateISO: "2025-11-18",
      status: "Completed",
      propertyLabel: "Penthouse · Miami, FL",
      city: "Miami",
      amountCents: 16000,
      serviceTypeLabel: "Move-out",
    },
    {
      id: 806,
      dateISO: "2025-11-17",
      status: "Cancelled",
      propertyLabel: "Studio · Orlando, FL",
      city: "Orlando",
      amountCents: 0,
      serviceTypeLabel: "Cancelled",
    },
  ],
};

function formatMoney(amountCents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amountCents / 100);
}

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function getStatusBadgeClasses(status: HistoryJobStatus): string {
  switch (status) {
    case "Completed":
      return "bg-emerald-500/20 text-emerald-200 border-emerald-400/70";
    case "Cancelled":
      return "bg-slate-500/20 text-slate-200 border-slate-400/70";
    case "NoShow":
      return "bg-amber-500/20 text-amber-200 border-amber-400/70";
    default:
      return "bg-slate-500/20 text-slate-200 border-slate-400/70";
  }
}

function getStatusChipLabel(status: HistoryJobStatus): string {
  switch (status) {
    case "Completed":
      return "Completed";
    case "Cancelled":
      return "Cancelled";
    case "NoShow":
      return "No-show";
    default:
      return status;
  }
}

function normalizeHistoryJob(raw: any, index: number): HistoryJob {
  const statusRaw: HistoryJobStatus =
    raw.status ?? raw.jobStatus ?? raw.job_status ?? "Completed";

  const safeStatus: HistoryJobStatus =
    statusRaw === "Completed" ||
    statusRaw === "Cancelled" ||
    statusRaw === "NoShow"
      ? statusRaw
      : "Completed";

  return {
    id: Number(raw.id ?? 800 + index),
    dateISO: raw.dateISO ?? raw.date_iso ?? raw.date ?? "2025-11-21",
    status: safeStatus,
    propertyLabel:
      raw.propertyLabel ?? raw.property_label ?? raw.property?.label ?? "Property",
    city: raw.city ?? raw.property?.city ?? null,
    amountCents:
      typeof raw.amountCents === "number"
        ? raw.amountCents
        : typeof raw.amount_cents === "number"
        ? raw.amount_cents
        : 0,
    serviceTypeLabel:
      raw.serviceTypeLabel ??
      raw.service_type_label ??
      raw.label ??
      "Standard clean",
  };
}

function normalizeHistoryResponse(raw: any): CleanerHistoryResponse {
  if (!raw || typeof raw !== "object") {
    return SAMPLE_HISTORY;
  }

  const summaryRaw = raw.summary ?? {};
  const jobsRaw = Array.isArray(raw.jobs) ? raw.jobs : [];

  const summary: HistorySummary = {
    weekLabel: summaryRaw.weekLabel ?? summaryRaw.week_label ?? "This week",
    totalEarningsCents:
      typeof summaryRaw.totalEarningsCents === "number"
        ? summaryRaw.totalEarningsCents
        : typeof summaryRaw.total_earnings_cents === "number"
        ? summaryRaw.total_earnings_cents
        : SAMPLE_HISTORY.summary.totalEarningsCents,
    jobsCompleted:
      typeof summaryRaw.jobsCompleted === "number"
        ? summaryRaw.jobsCompleted
        : typeof summaryRaw.jobs_completed === "number"
        ? summaryRaw.jobs_completed
        : SAMPLE_HISTORY.summary.jobsCompleted,
    jobsCancelled:
      typeof summaryRaw.jobsCancelled === "number"
        ? summaryRaw.jobsCancelled
        : typeof summaryRaw.jobs_cancelled === "number"
        ? summaryRaw.jobs_cancelled
        : SAMPLE_HISTORY.summary.jobsCancelled,
  };

  const jobs =
    jobsRaw.length === 0
      ? SAMPLE_HISTORY.jobs
      : jobsRaw.map(normalizeHistoryJob);

  return { summary, jobs };
}

export default function CleanerHistoryPage() {
  const [data, setData] = useState<CleanerHistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${API_BASE_URL}/api/cleaners/me/history`);

        // If backend is not ready (404, 500, etc), just use mock.
        if (!res.ok) {
          setError(
            "Backend history endpoint is not ready yet. Showing mock data so you can test the UI."
          );
          setData(SAMPLE_HISTORY);
          return;
        }

        const json = await res.json();
        setData(normalizeHistoryResponse(json));
      } catch {
        // Network or other error – still no console.error to avoid dev overlay.
        setError(
          "Could not reach /api/cleaners/me/history. Showing mock data so you can test the UI."
        );
        setData(SAMPLE_HISTORY);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const history = data ?? SAMPLE_HISTORY;
  const weekLabel = history.summary.weekLabel;
  const totalEarnings = formatMoney(history.summary.totalEarningsCents);

  const averagePerJob = useMemo(() => {
    if (history.summary.jobsCompleted <= 0) return null;
    const avg =
      history.summary.totalEarningsCents / history.summary.jobsCompleted;
    return formatMoney(Math.round(avg));
  }, [history.summary.totalEarningsCents, history.summary.jobsCompleted]);

  return (
    <div className="space-y-4">
      {/* HERO */}
      <section className="rounded-3xl bg-gradient-to-r from-[#22C55E] via-[#0EA5E9] to-[#6366F1] px-4 py-4 shadow-[0_18px_40px_rgba(56,189,248,0.75)] text-slate-50">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-100/80">
          Cleaner · Earnings
        </p>
        <h2 className="text-sm font-semibold mt-1">History & earnings</h2>
        <p className="text-[11px] mt-1 text-slate-100/90">
          {weekLabel} · This view is mock-only for now. In the real version it
          will read from the database and payment records.
        </p>

        <div className="mt-3 grid grid-cols-3 gap-3 text-[11px]">
          <div className="rounded-2xl bg-slate-950/80 border border-emerald-500/60 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-emerald-200 font-semibold">
                Earned
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-emerald-400 to-lime-300" />
            </div>
            <div className="mt-1 text-[15px] font-semibold text-slate-50">
              {totalEarnings}
            </div>
            <div className="mt-1 text-[10px] text-emerald-100/80">
              Total in this period
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/80 border border-slate-700 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-200 font-semibold">
                Jobs done
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-sky-400 to-cyan-300" />
            </div>
            <div className="mt-1 text-[15px] font-semibold text-slate-50">
              {history.summary.jobsCompleted}
            </div>
            <div className="mt-1 text-[10px] text-slate-200/80">
              Completed jobs
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/80 border border-amber-500/60 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-200 font-semibold">
                Cancelled
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-amber-400 to-orange-300" />
            </div>
            <div className="mt-1 text-[15px] font-semibold text-slate-50">
              {history.summary.jobsCancelled}
            </div>
            <div className="mt-1 text-[10px] text-amber-100/80">
              Cancelled or no-show
            </div>
          </div>
        </div>

        {averagePerJob && (
          <p className="mt-2 text-[11px] text-slate-100/90">
            Average per completed job:{" "}
            <span className="font-semibold">{averagePerJob}</span>
          </p>
        )}

        {loading && (
          <p className="mt-2 text-[11px] text-slate-100/80">
            Loading history from backend…
          </p>
        )}
        {error && (
          <p className="mt-1 text-[11px] text-amber-100/90">{error}</p>
        )}
      </section>

      {/* JOB LIST */}
      <section className="rounded-3xl bg-slate-950/90 border border-slate-800 px-4 py-4 shadow-[0_16px_32px_rgba(15,23,42,0.9)] space-y-3 text-slate-50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold">Recent jobs</p>
            <p className="text-[11px] text-slate-400">
              Scroll to see older jobs. Cards are grouped by date.
            </p>
          </div>
        </div>

        <div className="max-h-[420px] overflow-y-auto pr-1 space-y-2">
          {history.jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-[22px] bg-slate-900/80 border border-slate-800 px-3.5 py-2.5 space-y-2 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_18px_32px_rgba(15,23,42,0.9)]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-2xl bg-slate-950 border border-slate-700 flex items-center justify-center text-[11px] font-bold">
                    $
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-slate-50">
                      {job.propertyLabel}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {job.city ?? "No city"} · {job.serviceTypeLabel}
                    </p>
                  </div>
                </div>
                <span
                  className={[
                    "inline-flex items-center gap-1 px-2 py-[2px] rounded-full border text-[9px] font-semibold",
                    getStatusBadgeClasses(job.status),
                  ].join(" ")}
                >
                  {getStatusChipLabel(job.status)}
                </span>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-300">
                <span>{formatShortDate(job.dateISO)}</span>
                <span className="font-semibold">
                  {formatMoney(job.amountCents)}
                </span>
              </div>
            </div>
          ))}

          {history.jobs.length === 0 && !loading && (
            <p className="text-[11px] text-slate-400">
              No history jobs available for this period.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

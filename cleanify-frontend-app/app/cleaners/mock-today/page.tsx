"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const API_BASE_URL = "http://localhost:4000";

type JobStatus =
  | "Scheduled"
  | "InProgress"
  | "Completed"
  | "PendingConfirmation"
  | "Cancelled";

type TodayJob = {
  id: number;
  clientName: string;
  propertyLabel: string;
  shortAddress: string | null;
  city: string | null;
  state: string | null;
  scheduledDate: string;
  scheduleBlock: number;
  blockLabel: string;
  jobStatus: JobStatus;
  serviceTypeLabel: string;
  hasPets: boolean;
};

type TodayResponse = {
  date: string;
  totalJobs: number;
  jobs: TodayJob[];
};

const SAMPLE_TODAY: TodayResponse = {
  date: "2025-11-22",
  totalJobs: 3,
  jobs: [
    {
      id: 101,
      clientName: "John Doe",
      propertyLabel: "Airbnb #1",
      shortAddress: "Miami, FL",
      city: "Miami",
      state: "FL",
      scheduledDate: "2025-11-22",
      scheduleBlock: 1,
      blockLabel: "Block 1 – Morning",
      jobStatus: "Scheduled",
      serviceTypeLabel: "Standard clean",
      hasPets: false,
    },
    {
      id: 102,
      clientName: "Sarah Johnson",
      propertyLabel: "Lake House",
      shortAddress: "Orlando, FL",
      city: "Orlando",
      state: "FL",
      scheduledDate: "2025-11-22",
      scheduleBlock: 2,
      blockLabel: "Block 2 – Midday",
      jobStatus: "InProgress",
      serviceTypeLabel: "Deep clean",
      hasPets: true,
    },
    {
      id: 103,
      clientName: "Alex Brown",
      propertyLabel: "Condo #502",
      shortAddress: "Tampa, FL",
      city: "Tampa",
      state: "FL",
      scheduledDate: "2025-11-22",
      scheduleBlock: 4,
      blockLabel: "Block 4 – Evening",
      jobStatus: "Completed",
      serviceTypeLabel: "Move-out",
      hasPets: false,
    },
  ],
};

function getStatusBadgeClasses(status: JobStatus): string {
  switch (status) {
    case "Completed":
      return "bg-emerald-500/20 text-emerald-200 border-emerald-400/70";
    case "InProgress":
      return "bg-sky-500/20 text-sky-200 border-sky-400/70";
    case "PendingConfirmation":
      return "bg-amber-500/20 text-amber-200 border-amber-400/70";
    case "Cancelled":
      return "bg-rose-500/20 text-rose-200 border-rose-400/70";
    default:
      return "bg-slate-500/20 text-slate-200 border-slate-400/70";
  }
}

function getBlockLabelShort(blockLabel: string, scheduleBlock: number): string {
  if (blockLabel) return blockLabel;
  switch (scheduleBlock) {
    case 1:
      return "Block 1 – Morning";
    case 2:
      return "Block 2 – Midday";
    case 3:
      return "Block 3 – Afternoon";
    case 4:
      return "Block 4 – Evening";
    default:
      return `Block ${scheduleBlock}`;
  }
}

function formatTodayLabel(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function normalizeTodayJob(raw: any, index: number): TodayJob {
  const jobStatusRaw: JobStatus =
    raw.jobStatus ?? raw.job_status ?? "Scheduled";

  const safeStatus: JobStatus =
    jobStatusRaw === "Scheduled" ||
    jobStatusRaw === "InProgress" ||
    jobStatusRaw === "Completed" ||
    jobStatusRaw === "PendingConfirmation" ||
    jobStatusRaw === "Cancelled"
      ? jobStatusRaw
      : "Scheduled";

  const scheduleBlock =
    typeof raw.scheduleBlock === "number"
      ? raw.scheduleBlock
      : typeof raw.schedule_block === "number"
      ? raw.schedule_block
      : 1;

  const blockLabel =
    raw.blockLabel ?? raw.block_label ?? getBlockLabelShort("", scheduleBlock);

  return {
    id: Number(raw.id ?? 2000 + index),
    clientName:
      raw.clientName ?? raw.client_name ?? raw.client?.fullName ?? "Client",
    propertyLabel:
      raw.propertyLabel ?? raw.property_label ?? raw.property?.label ?? "",
    shortAddress:
      raw.shortAddress ??
      raw.short_address ??
      raw.property?.shortAddress ??
      null,
    city: raw.city ?? raw.property?.city ?? null,
    state: raw.state ?? raw.property?.state ?? null,
    scheduledDate: raw.scheduledDate ?? raw.scheduled_date ?? SAMPLE_TODAY.date,
    scheduleBlock,
    blockLabel,
    jobStatus: safeStatus,
    serviceTypeLabel:
      raw.serviceTypeLabel ?? raw.service_type_label ?? "Standard clean",
    hasPets: Boolean(
      raw.hasPets ??
        raw.pets?.hasPets ??
        raw.has_pets ??
        raw.pets_has_pets ??
        false
    ),
  };
}

export default function CleanerTodayPage() {
  const [todayData, setTodayData] = useState<TodayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const jobs = todayData?.jobs ?? SAMPLE_TODAY.jobs;
  const dateLabel = formatTodayLabel(todayData?.date ?? SAMPLE_TODAY.date);

  const totalJobs = jobs.length;
  const completedJobs = jobs.filter((j) => j.jobStatus === "Completed").length;
  const inProgressJobs = jobs.filter((j) => j.jobStatus === "InProgress").length;

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE_URL}/api/jobs/today`);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json = await res.json();
        const rawJobs = Array.isArray(json?.jobs) ? json.jobs : [];
        const date =
          typeof json?.date === "string" ? json.date : SAMPLE_TODAY.date;

        if (!rawJobs || rawJobs.length === 0) {
          setTodayData({
            ...SAMPLE_TODAY,
            date,
          });
        } else {
          setTodayData({
            date,
            totalJobs: rawJobs.length,
            jobs: rawJobs.map(normalizeTodayJob),
          });
        }
      } catch (err) {
        console.error(err);
        setError(
          "Could not reach /api/jobs/today. Showing mock data so you can test the UI."
        );
        setTodayData(SAMPLE_TODAY);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <section className="rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#020617] to-[#0B1120] px-4 py-4 shadow-[0_18px_40px_rgba(15,23,42,0.9)] text-slate-50">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Cleaner · Today
        </p>
        <h2 className="text-sm font-semibold mt-1">Today</h2>
        <p className="text-[11px] mt-1 text-slate-300">
          {dateLabel} · Tap a job to open details. Start and finish from the job
          screen.
        </p>

        <div className="mt-3 grid grid-cols-3 gap-3 text-[11px]">
          <div className="rounded-2xl bg-slate-900/80 border border-slate-700 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-semibold">
                Jobs today
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-sky-500 to-cyan-400" />
            </div>
            <div className="mt-1 text-[15px] font-semibold text-slate-50">
              {totalJobs}
            </div>
            <div className="mt-1 text-[10px] text-slate-500">
              Total assigned
            </div>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-emerald-700/70 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-emerald-300 font-semibold">
                In progress
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-emerald-400 to-lime-400" />
            </div>
            <div className="mt-1 text-[15px] font-semibold text-slate-50">
              {inProgressJobs}
            </div>
            <div className="mt-1 text-[10px] text-slate-500">
              Working right now
            </div>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-emerald-700/40 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-emerald-300 font-semibold">
                Done
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-slate-100 to-slate-400" />
            </div>
            <div className="mt-1 text-[15px] font-semibold text-slate-50">
              {completedJobs}
            </div>
            <div className="mt-1 text-[10px] text-slate-500">
              Completed today
            </div>
          </div>
        </div>

        {loading && (
          <p className="mt-2 text-[11px] text-slate-400">
            Loading jobs from backend…
          </p>
        )}
        {error && (
          <p className="mt-1 text-[11px] text-amber-300">{error}</p>
        )}
      </section>

      {/* JOB LIST */}
      <section className="rounded-3xl bg-slate-950/90 border border-slate-800 px-4 py-4 shadow-[0_16px_32px_rgba(15,23,42,0.9)] space-y-3 text-slate-50">
        <div className="flex items-center justify-between gap-3 mb-1">
          <div>
            <p className="text-xs font-semibold text-slate-50">
              Your jobs today
            </p>
            <p className="text-[11px] text-slate-400">
              Cards are fully tappable. This is a mock-friendly view.
            </p>
          </div>
        </div>

        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {jobs.map((job) => {
            const statusClasses = getStatusBadgeClasses(job.jobStatus);
            const address =
              job.shortAddress ??
              [job.city, job.state].filter(Boolean).join(", ") ??
              "No address";
            const petsLabel = job.hasPets ? "Pets at home" : "No pets";

            return (
              <Link
                key={job.id}
                href={`/cleaners/jobs/${job.id}`}
                className="block group"
              >
                <div className="rounded-[24px] bg-slate-900/80 border border-slate-700 px-3.5 py-3 space-y-2 transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-[0_18px_32px_rgba(15,23,42,0.9)] group-active:scale-[0.99]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-semibold text-slate-50">
                        {job.clientName}
                      </p>
                      <p className="mt-[2px] inline-flex items-center gap-1 rounded-full border border-sky-500/60 bg-sky-500/15 px-2 py-[2px] text-[10px] font-medium text-sky-100">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-400" />
                        {job.serviceTypeLabel}
                      </p>
                    </div>
                    <span
                      className={[
                        "inline-flex items-center gap-1 px-2 py-[2px] rounded-full border text-[9px] font-semibold",
                        statusClasses,
                      ].join(" ")}
                    >
                      {job.jobStatus}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-300 space-y-1">
                    <p className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-xl bg-slate-800 border border-slate-600 text-[10px] font-bold">
                        H
                      </span>
                      <span className="truncate">{job.propertyLabel}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-xl bg-slate-800 border border-slate-600 text-[10px] font-bold">
                        L
                      </span>
                      <span className="truncate">{address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-xl bg-slate-800 border border-slate-600 text-[10px] font-bold">
                        B
                      </span>
                      <span className="truncate">
                        {getBlockLabelShort(job.blockLabel, job.scheduleBlock)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {petsLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-400" />
                      Tap to open job
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}

          {jobs.length === 0 && !loading && (
            <p className="text-[11px] text-slate-400">
              No jobs assigned for today.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

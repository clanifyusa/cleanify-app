'use client';

import React, { useEffect, useMemo, useState } from 'react';

type Frequency = 'OneTime' | 'Weekly' | 'BiWeekly' | 'Monthly';
type TimeWindow = 'Morning' | 'Midday' | 'Afternoon' | 'Evening';
type JobStatus = 'Scheduled' | 'Completed' | 'Cancelled';

interface JobApiRecord {
  id: number;
  createdAt: string;
  updatedAt: string;

  dateISO: string;
  dayOfWeek: string;
  timeWindow: TimeWindow;

  clientName: string | null;
  propertyLabel: string | null;

  quoteId: number | null;
  frequency: Frequency;
  serviceType: string;
  totalCents: number;

  jobStatus: JobStatus;
}

interface JobsResponse {
  data: JobApiRecord[];
  count: number;
}

const windowTimeLabel = (tw: TimeWindow): string => {
  if (tw === 'Morning') return '08:30';
  if (tw === 'Midday') return '11:00';
  if (tw === 'Afternoon') return '14:00';
  return '18:00';
};

const frequencyLabel = (f: Frequency) => {
  if (f === 'OneTime') return 'One-time';
  if (f === 'BiWeekly') return 'Every 2 weeks';
  return f;
};

const statusChipStyles: Record<JobStatus, string> = {
  Scheduled:
    'border-emerald-400 bg-emerald-500/10 text-emerald-200',
  Completed:
    'border-sky-400 bg-sky-500/10 text-sky-200',
  Cancelled:
    'border-rose-400 bg-rose-500/10 text-rose-200',
};

const CleanerTodayPage: React.FC = () => {
  const [jobs, setJobs] = useState<JobApiRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/jobs/from-quote');
        if (!res.ok) {
          throw new Error('Failed to load jobs');
        }
        const data: JobsResponse = await res.json();
        const items = Array.isArray(data.data) ? data.data : [];

        // sort by date then timeWindow
        const order = {
          Morning: 0,
          Midday: 1,
          Afternoon: 2,
          Evening: 3,
        } as const;

        items.sort((a, b) => {
          if (a.dateISO === b.dateISO) {
            return (
              order[a.timeWindow] - order[b.timeWindow]
            );
          }
          return a.dateISO.localeCompare(b.dateISO);
        });

        setJobs(items);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, []);

  const todayISO = useMemo(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }, []);

  const todayJobs = useMemo(
    () => jobs.filter((j) => j.dateISO === todayISO),
    [jobs, todayISO],
  );

  const hasRealJobs = todayJobs.length > 0;

  const formatCurrencyFromCents = (cents: number | null | undefined) => {
    if (!cents || Number.isNaN(cents)) return '-';
    const dollars = cents / 100;
    return dollars.toLocaleString(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    });
  };

  const formatHeaderDate = () => {
    const d = new Date(todayISO);
    return d.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  const mockRoute = [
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
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50 px-4 py-6">
      <div className="w-full max-w-md rounded-[40px] border border-slate-800 bg-slate-950/95 shadow-[0_24px_80px_rgba(0,0,0,0.9)] overflow-hidden relative">
        {/* phone bezel */}
        <div className="flex justify-center pt-3">
          <div className="h-1 w-24 rounded-full bg-slate-700" />
        </div>

        <div className="px-5 pt-3 pb-4 max-h-[640px] overflow-y-auto">
          {/* top */}
          <div className="flex items-center justify-between text-[10px] mb-2">
            <span className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-slate-200 border border-slate-700">
              CLEANER · TODAY
            </span>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-300 border border-emerald-500/40">
              Online
            </span>
          </div>

          <section className="mb-4">
            <h1 className="text-[15px] font-semibold text-slate-50">
              Today&apos;s jobs
            </h1>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {formatHeaderDate()} · jobs generated from accepted quotes.
            </p>
          </section>

          {/* stats */}
          <section className="mb-4 grid grid-cols-3 gap-2 text-[11px]">
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 px-3 py-2">
              <div className="text-[10px] text-slate-400">Jobs today</div>
              <div className="text-[15px] font-semibold text-slate-50">
                {hasRealJobs ? todayJobs.length : 3}
              </div>
              <div className="text-[10px] text-slate-500">
                {hasRealJobs
                  ? 'From accepted quotes'
                  : 'Sample until jobs exist'}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 px-3 py-2">
              <div className="text-[10px] text-slate-400">Completed</div>
              <div className="text-[15px] font-semibold text-slate-50">
                0
              </div>
              <div className="text-[10px] text-slate-500">Today</div>
            </div>
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 px-3 py-2">
              <div className="text-[10px] text-slate-400">Next job</div>
              <div className="text-[13px] font-semibold text-emerald-300">
                {hasRealJobs
                  ? windowTimeLabel(todayJobs[0].timeWindow)
                  : '08:30'}
              </div>
              <div className="text-[10px] text-slate-500">Local time</div>
            </div>
          </section>

          {/* error */}
          {error && (
            <div className="mb-3 rounded-2xl border border-red-500/70 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
              {error}
            </div>
          )}

          {/* list */}
          <section>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[12px] font-semibold text-slate-100">
                Today&apos;s route
              </h2>
              <span className="text-[11px] text-emerald-300">
                GPS map (later)
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mb-2">
              Tap any stop to open GPS directions or job details (in the
              future, when GPS + checklists are wired).
            </p>

            <div className="space-y-2 text-[11px]">
              {loading ? (
                <>
                  <div className="h-16 rounded-2xl bg-slate-800/60 animate-pulse" />
                  <div className="h-16 rounded-2xl bg-slate-800/60 animate-pulse" />
                </>
              ) : hasRealJobs ? (
                todayJobs.map((job) => {
                  const statusClasses =
                    statusChipStyles[job.jobStatus] ||
                    'border-slate-600 bg-slate-800 text-slate-200';

                  return (
                    <button
                      key={job.id}
                      type="button"
                      className="w-full rounded-2xl border border-slate-800 bg-slate-950/90 px-3 py-2 flex items-center justify-between hover:border-emerald-500/60 hover:bg-slate-900/90 transition text-left"
                    >
                      <div className="flex flex-col items-start">
                        <span className="text-[12px] font-semibold text-slate-50">
                          {job.clientName || 'Client'}
                          {job.propertyLabel
                            ? ` – ${job.propertyLabel}`
                            : ''}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {job.serviceType} · {frequencyLabel(job.frequency)}
                        </span>
                        <span className="mt-0.5 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] border border-slate-700 text-slate-300">
                          {formatCurrencyFromCents(job.totalCents)}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-[11px] text-slate-300">
                          {windowTimeLabel(job.timeWindow)}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${statusClasses}`}
                        >
                          {job.jobStatus}
                        </span>
                      </div>
                    </button>
                  );
                })
              ) : (
                mockRoute.map((job) => (
                  <button
                    key={job.name}
                    type="button"
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950/90 px-3 py-2 flex items-center justify-between hover:border-emerald-500/60 hover:bg-slate-900/90 transition text-left"
                  >
                    <div className="flex flex-col items-start">
                      <span className="text-[12px] font-semibold text-slate-50">
                        {job.name}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {job.city}
                      </span>
                      <span className="mt-0.5 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] border border-slate-700 text-slate-300">
                        Sample job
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
                ))
              )}
            </div>
          </section>

          {!hasRealJobs && !loading && (
            <p className="mt-3 text-[10px] text-slate-500">
              As soon as you accept a quote and use &quot;Create jobs from
              this quote&quot; in the Owner → Quotes screen, real jobs for
              that schedule will start to appear here by date.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CleanerTodayPage;

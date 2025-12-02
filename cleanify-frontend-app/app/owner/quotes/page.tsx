'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type Frequency = 'OneTime' | 'Weekly' | 'BiWeekly' | 'Monthly';
type QuoteStatus = 'Draft' | 'Preliminary' | 'Sent' | 'Accepted' | 'Rejected';

interface QuoteListItem {
  id: number;
  createdAt: string;
  clientName: string | null;
  propertyLabel: string | null;
  serviceType: string;
  frequency: Frequency;
  totalCents: number;
  quoteStatus: QuoteStatus;
}

interface QuotesApiResponse {
  data: QuoteListItem[];
  count: number;
}

const frequencyLabel = (f: Frequency) => {
  if (f === 'OneTime') return 'One-time';
  if (f === 'BiWeekly') return 'Every 2 weeks';
  return f;
};

const statusChipStyles: Record<QuoteStatus, string> = {
  Draft: 'bg-slate-700/60 text-slate-100 border-slate-400/60',
  Preliminary: 'bg-sky-500/10 text-sky-200 border-sky-400/60',
  Sent: 'bg-amber-500/10 text-amber-200 border-amber-400/60',
  Accepted: 'bg-emerald-500/10 text-emerald-200 border-emerald-400/60',
  Rejected: 'bg-rose-500/10 text-rose-200 border-rose-400/60',
};

const statusLabel = (s: QuoteStatus) => s;

const OwnerQuotesPage: React.FC = () => {
  const router = useRouter();

  const [quotes, setQuotes] = useState<QuoteListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | 'All'>(
    'All',
  );

  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  useEffect(() => {
    const loadQuotes = async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (search.trim()) {
          params.set('clientName', search.trim());
        }
        if (statusFilter !== 'All') {
          params.set('status', statusFilter);
        }

        const qs = params.toString();
        const res = await fetch(`/api/quotes${qs ? `?${qs}` : ''}`);
        if (!res.ok) {
          throw new Error('Failed to load quotes');
        }

        const data: QuotesApiResponse = await res.json();
        const items = Array.isArray(data.data) ? data.data : [];

        // sort newest first
        items.sort((a, b) => {
          const da = new Date(a.createdAt).getTime();
          const db = new Date(b.createdAt).getTime();
          return db - da;
        });

        setQuotes(items);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    loadQuotes();
  }, [search, statusFilter]);

  const formatCurrency = (cents: number) => {
    if (!cents || Number.isNaN(cents)) return '-';
    const dollars = cents / 100;
    return dollars.toLocaleString(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (value: string) => {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  };

  const handleUpdateStatus = async (
    id: number,
    newStatus: QuoteStatus,
  ) => {
    setUpdateError(null);
    setUpdatingId(id);

    try {
      const res = await fetch('/api/quotes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, quoteStatus: newStatus }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          data?.error || 'Failed to update quote status.',
        );
      }

      const updated = (await res.json()) as QuoteListItem;

      setQuotes((prev) =>
        prev.map((q) => (q.id === updated.id ? { ...q, ...updated } : q)),
      );
    } catch (err: any) {
      console.error(err);
      setUpdateError(err.message || 'Failed to update quote status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenCreateJobs = (q: QuoteListItem) => {
    const params = new URLSearchParams();
    params.set('quoteId', String(q.id));
    if (q.clientName) params.set('clientName', q.clientName);
    if (q.propertyLabel) params.set('propertyLabel', q.propertyLabel);
    params.set('frequency', q.frequency);
    params.set('serviceType', q.serviceType);
    params.set('totalCents', String(q.totalCents || 0));

    router.push(`/owner/quotes/create-jobs?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 text-slate-50 px-4 py-6">
      <div className="relative w-full max-w-md rounded-[32px] border border-slate-800 bg-slate-950/85 shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* phone bezel */}
        <div className="flex justify-center pt-3">
          <div className="h-1 w-24 rounded-full bg-slate-700" />
        </div>

        <div className="px-5 pb-6 pt-3">
          <header className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-base font-semibold text-slate-50">
                Quotes
              </h1>
              <p className="text-[11px] text-slate-400">
                On-site quotes you&apos;ve saved in the app.
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold text-emerald-300">
              Owner
            </span>
          </header>

          {/* Filters */}
          <div className="mb-3 space-y-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by client..."
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
            />
            <div className="flex items-center gap-2 text-[11px]">
              <span className="text-slate-400">Status:</span>
              <div className="flex-1 flex gap-1 overflow-x-auto no-scrollbar">
                {(
                  [
                    'All',
                    'Draft',
                    'Preliminary',
                    'Sent',
                    'Accepted',
                    'Rejected',
                  ] as const
                ).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() =>
                      setStatusFilter(
                        status === 'All' ? 'All' : (status as QuoteStatus),
                      )
                    }
                    className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                      statusFilter === status
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-3 rounded-2xl border border-red-500/60 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
              {error}
            </div>
          )}

          {updateError && (
            <div className="mb-3 rounded-2xl border border-amber-500/60 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
              {updateError}
            </div>
          )}

          {/* List */}
          <div className="max-h-[430px] space-y-2 overflow-y-auto pr-1">
            {loading ? (
              <>
                <div className="h-18 rounded-2xl bg-slate-800/60 animate-pulse" />
                <div className="h-18 rounded-2xl bg-slate-800/60 animate-pulse" />
              </>
            ) : quotes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 px-4 py-8 text-center text-[12px] text-slate-400">
                No quotes yet.
                <br />
                Tap the green button to create your first on-site quote.
              </div>
            ) : (
              quotes.map((q) => {
                const statusStyle =
                  statusChipStyles[q.quoteStatus] ||
                  'bg-slate-700/60 text-slate-100 border-slate-500/60';

                const isUpdating = updatingId === q.id;
                const canCreateJobs = q.quoteStatus === 'Accepted';

                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 px-3 py-3 text-[13px]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <div className="font-semibold text-slate-50">
                            {q.clientName || 'Unknown client'}
                          </div>
                          {q.propertyLabel && (
                            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                              {q.propertyLabel}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          {q.serviceType} • {frequencyLabel(q.frequency)}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          Created {formatDate(q.createdAt)}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <div className="text-[11px] text-slate-400">
                          Total
                        </div>
                        <div className="text-[13px] font-semibold text-emerald-300">
                          {formatCurrency(q.totalCents)}
                        </div>
                        <span
                          className={`mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusStyle}`}
                        >
                          {statusLabel(q.quoteStatus)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateStatus(q.id, 'Accepted')
                        }
                        disabled={isUpdating || q.quoteStatus === 'Accepted'}
                        className="flex-1 rounded-xl border border-emerald-500/60 bg-emerald-500/10 px-3 py-1.5 text-[11px] text-emerald-100 hover:bg-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition"
                      >
                        {q.quoteStatus === 'Accepted'
                          ? 'Accepted'
                          : isUpdating
                          ? 'Updating...'
                          : 'Mark Accepted'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateStatus(q.id, 'Rejected')
                        }
                        disabled={isUpdating || q.quoteStatus === 'Rejected'}
                        className="flex-1 rounded-xl border border-rose-500/60 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-100 hover:bg-rose-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition"
                      >
                        {q.quoteStatus === 'Rejected'
                          ? 'Rejected'
                          : isUpdating
                          ? 'Updating...'
                          : 'Mark Rejected'}
                      </button>
                    </div>

                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleOpenCreateJobs(q)}
                        disabled={!canCreateJobs}
                        className={`rounded-xl px-3 py-1.5 text-[11px] font-medium transition ${
                          canCreateJobs
                            ? 'border border-sky-500/60 bg-sky-500/10 text-sky-100 hover:bg-sky-500/20'
                            : 'border border-slate-700 bg-slate-900/80 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {canCreateJobs
                          ? 'Create jobs from this quote'
                          : 'Accept quote to create jobs'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Floating New Quote button */}
        <Link
          href="/owner/quotes/new"
          className="absolute -bottom-4 right-6 inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-xl shadow-emerald-500/40 hover:bg-emerald-400 transition"
        >
          <span className="text-xl font-bold">+</span>
        </Link>
      </div>
    </div>
  );
};

export default OwnerQuotesPage;

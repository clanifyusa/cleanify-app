'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface ClientSummary {
  id: number;
  fullName: string;
  primaryPhone: string;
  email?: string | null;
}

const OwnerClientsPage: React.FC = () => {
  const [clients, setClients] = useState<ClientSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadClients = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) {
          params.set('search', search.trim());
        }
        params.set('page', '1');
        params.set('pageSize', '50');

        const res = await fetch(`/api/clients?${params.toString()}`);
        if (!res.ok) {
          throw new Error('Failed to load clients');
        }
        const data = await res.json();
        const items: ClientSummary[] = Array.isArray(data.items)
          ? data.items
          : Array.isArray(data)
          ? data
          : [];
        setClients(items);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    loadClients();
  }, [search]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 text-slate-50 px-4 py-6">
      <div className="relative w-full max-w-md rounded-[32px] border border-slate-800 bg-slate-950/80 shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
        {/* Phone top bezel */}
        <div className="flex justify-center pt-3">
          <div className="h-1 w-24 rounded-full bg-slate-700" />
        </div>

        <div className="px-5 pb-6 pt-3">
          <header className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-base font-semibold text-slate-50">
                Clients
              </h1>
              <p className="text-[11px] text-slate-400">
                All your active clients in one place.
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold text-emerald-300">
              Owner
            </span>
          </header>

          <div className="mb-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or phone..."
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
              />
            </div>
          </div>

          {error && (
            <div className="mb-2 rounded-2xl border border-red-500/60 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
              {error}
            </div>
          )}

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {loading ? (
              <div className="text-[12px] text-slate-400">Loading clients...</div>
            ) : clients.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/40 px-3 py-6 text-center text-[12px] text-slate-400">
                No clients yet. Tap the green button to add your first client.
              </div>
            ) : (
              clients.map((client) => (
                <Link
                  key={client.id}
                  href={`/owner/clients/${client.id}`}
                  className="block rounded-2xl border border-slate-800 bg-slate-900/60 px-3 py-3 text-[13px] hover:border-emerald-400/70 hover:bg-slate-900/90 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-50">
                        {client.fullName}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {client.primaryPhone || 'No phone'}
                      </div>
                    </div>
                    <div className="flex flex-col items-end text-[11px] text-slate-400">
                      {client.email && (
                        <span className="truncate max-w-[120px]">
                          {client.email}
                        </span>
                      )}
                      <span className="mt-1 inline-flex items-center rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                        View details →
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Floating new client button */}
        <Link
          href="/owner/clients/new"
          className="absolute -bottom-4 right-6 inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-xl shadow-emerald-500/40 hover:bg-emerald-400 transition"
        >
          <span className="text-xl font-bold">+</span>
        </Link>
      </div>
    </div>
  );
};

export default OwnerClientsPage;

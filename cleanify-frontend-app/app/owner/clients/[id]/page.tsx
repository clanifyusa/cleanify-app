'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface ClientDetail {
  id: number;
  fullName: string;
  primaryPhone?: string | null;
  email?: string | null;
  preferredContactChannel?: string | null;
  cityStateLabel?: string | null;
}

interface ClientProperty {
  id: number;
  label: string;
  shortAddress: string;
  propertyType?: string | null;
}

const OwnerClientDetailPage: React.FC = () => {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const clientIdParam = params?.id;

  const [client, setClient] = useState<ClientDetail | null>(null);
  const [properties, setProperties] = useState<ClientProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clientIdParam) return;

    const loadClient = async () => {
      setLoading(true);
      setError(null);

      try {
        // 1) Load client
        const res = await fetch(`/api/clients/${clientIdParam}`);
        if (!res.ok) {
          throw new Error('Failed to load client');
        }
        const data = await res.json();

        const normalizedClient: ClientDetail = {
          id: data.id,
          fullName: data.fullName || data.name || 'Client',
          primaryPhone: data.primaryPhone || data.phone || null,
          email: data.email || null,
          preferredContactChannel:
            data.preferredContactChannel || data.contactChannel || null,
          cityStateLabel:
            data.cityStateLabel ||
            (data.city && data.state ? `${data.city}, ${data.state}` : null),
        };

        let propsList: ClientProperty[] = [];

        // 2) Try to read properties from client payload
        if (Array.isArray(data.properties)) {
          propsList = data.properties.map((p: any) => ({
            id: p.id,
            label: p.label || p.nickname || 'Property',
            shortAddress:
              (p.city && p.state ? `${p.city}, ${p.state}` : p.street) ||
              'Address not set',
            propertyType: p.propertyType || null,
          }));
        } else {
          // 3) Fallback to GET /api/clients/{clientId}/properties
          try {
            const propsRes = await fetch(
              `/api/clients/${clientIdParam}/properties`,
            );
            if (propsRes.ok) {
              const raw = await propsRes.json();
              const arr = Array.isArray(raw?.data)
                ? raw.data
                : Array.isArray(raw)
                ? raw
                : Array.isArray(raw?.items)
                ? raw.items
                : [];

              propsList = arr.map((p: any) => ({
                id: p.id,
                label: p.label || p.nickname || 'Property',
                shortAddress:
                  (p.city && p.state ? `${p.city}, ${p.state}` : p.street) ||
                  'Address not set',
                propertyType: p.propertyType || null,
              }));
            }
          } catch (err) {
            console.error(err);
          }
        }

        setClient(normalizedClient);
        setProperties(propsList);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    loadClient();
  }, [clientIdParam]);

  const formatPhone = (phone?: string | null) => {
    if (!phone) return 'No phone';
    return phone;
  };

  const buildQuoteUrl = (property?: ClientProperty) => {
    if (!client) return '/owner/quotes/new';

    const queryParts: string[] = [];

    queryParts.push(`clientId=${encodeURIComponent(String(client.id))}`);
    if (client.fullName) {
      queryParts.push(
        `clientName=${encodeURIComponent(client.fullName)}`,
      );
    }

    if (property) {
      queryParts.push(`propertyId=${encodeURIComponent(String(property.id))}`);
      queryParts.push(
        `propertyLabel=${encodeURIComponent(property.label)}`,
      );
    }

    const qs = queryParts.join('&');
    return `/owner/quotes/new${qs ? `?${qs}` : ''}`;
  };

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
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1.5 text-[11px] text-slate-200 hover:bg-slate-900/80 transition"
            >
              <span className="mr-1 text-[13px]">←</span>
              Back
            </button>
            <div className="text-right">
              <div className="text-[11px] text-slate-400">Client</div>
              {client && (
                <div className="text-[12px] font-semibold text-slate-100">
                  {client.fullName}
                </div>
              )}
            </div>
          </header>

          {/* errors / loading */}
          {error && (
            <div className="mb-3 rounded-2xl border border-red-500/70 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
              {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-3">
              <div className="h-24 rounded-2xl bg-slate-800/70 animate-pulse" />
              <div className="h-20 rounded-2xl bg-slate-800/70 animate-pulse" />
              <div className="h-24 rounded-2xl bg-slate-800/70 animate-pulse" />
            </div>
          ) : !client ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/70 px-4 py-8 text-center text-[12px] text-slate-400">
              Client not found. Go back to the list and try again.
            </div>
          ) : (
            <>
              {/* client summary */}
              <section className="mb-3 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-slate-950 px-3 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h1 className="text-[15px] font-semibold text-slate-50">
                      {client.fullName}
                    </h1>
                    <div className="mt-1 text-[11px] text-slate-300">
                      {client.cityStateLabel || 'City not set'}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {formatPhone(client.primaryPhone)}
                    </div>
                    {client.email && (
                      <div className="mt-1 text-[11px] text-slate-400">
                        {client.email}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {client.preferredContactChannel && (
                      <span className="inline-flex items-center rounded-full border border-emerald-400/60 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                        Prefers {client.preferredContactChannel}
                      </span>
                    )}
                    <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-950/70 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                      {properties.length} propert
                      {properties.length === 1 ? 'y' : 'ies'}
                    </span>
                  </div>
                </div>

                {/* quick new quote (no specific property) */}
                <div className="mt-3 flex justify-end">
                  <Link
                    href={buildQuoteUrl()}
                    className="inline-flex items-center rounded-xl bg-emerald-500 px-3 py-1.5 text-[11px] font-semibold text-slate-950 shadow-sm shadow-emerald-500/40 hover:bg-emerald-400 transition"
                  >
                    New quote for this client
                  </Link>
                </div>
              </section>

              {/* properties */}
              <section className="mb-3 rounded-2xl border border-slate-800 bg-slate-950/85 px-3 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-[12px] font-semibold text-slate-100">
                    Properties
                  </h2>
                  <span className="text-[11px] text-slate-500">
                    {properties.length} total
                  </span>
                </div>

                {properties.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/70 px-3 py-4 text-[11px] text-slate-400">
                    No properties yet.
                    <br />
                    You can still create a quote with just the client, then
                    add the property later.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {properties.map((prop) => (
                      <div
                        key={prop.id}
                        className="rounded-2xl border border-slate-800 bg-slate-900/80 px-3 py-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-1.5">
                              <div className="text-[13px] font-semibold text-slate-50">
                                {prop.label}
                              </div>
                              {prop.propertyType && (
                                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                                  {prop.propertyType}
                                </span>
                              )}
                            </div>
                            <div className="mt-1 text-[11px] text-slate-300">
                              {prop.shortAddress}
                            </div>
                          </div>
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <Link
                            href={buildQuoteUrl(prop)}
                            className="flex-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-center text-[11px] font-semibold text-slate-950 shadow-sm shadow-emerald-500/40 hover:bg-emerald-400 transition"
                          >
                            New quote for this property
                          </Link>
                          <button
                            type="button"
                            disabled
                            className="flex-1 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-[11px] text-slate-500 cursor-not-allowed"
                          >
                            View jobs (soon)
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerClientDetailPage;

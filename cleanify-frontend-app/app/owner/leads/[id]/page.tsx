"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

type ApiLead = {
  id: number;
  full_name: string;
  primary_phone: string;
  email: string | null;
  city: string | null;
  state: string | null;
  lead_source: string | null;
  preferred_contact_channel: string | null;
  notes: string | null;
  created_at: string;
};

type ConvertResult = {
  client: {
    id: number;
    full_name: string;
  };
  property: {
    id: number;
    label: string;
  };
};

export default function LeadDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const leadId = params.id;
  const [lead, setLead] = useState<ApiLead | null>(null);
  const [loading, setLoading] = useState(true);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [convertMessage, setConvertMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadLead() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(
          `http://localhost:4000/api/leads/${leadId}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          const text = await res.text();
          console.error("Failed to load lead", res.status, text);
          throw new Error("Failed to load lead");
        }
        const data: ApiLead = await res.json();
        if (!cancelled) {
          setLead(data);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || "Failed to load lead");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadLead();
    return () => {
      cancelled = true;
    };
  }, [leadId]);

  async function handleConvert() {
    if (!lead) return;
    setConverting(true);
    setError(null);
    setConvertMessage(null);

    try {
      const res = await fetch(
        `http://localhost:4000/api/leads/${lead.id}/convert-to-client`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!res.ok) {
        const text = await res.text();
        console.error("Convert failed", res.status, text);
        throw new Error("Failed to convert lead");
      }

      const data: ConvertResult = await res.json();
      setConvertMessage(
        `Lead converted. Client #${data.client.id} (${data.client.full_name}) and property "${data.property.label}" created.`
      );

      // Optional: redirect to client after a short delay
      setTimeout(() => {
        window.location.href = `/owner/clients/${data.client.id}`;
      }, 1200);
    } catch (err: any) {
      setError(err?.message || "Failed to convert lead");
    } finally {
      setConverting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-900 via-black to-zinc-900 text-white">
      {/* Phone frame */}
      <div className="w-full max-w-md rounded-[40px] border border-white/10 bg-black/80 shadow-[0_0_80px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Top bar */}
        <div className="px-6 pt-5 pb-3 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link
              href="/owner/leads"
              className="text-xs text-zinc-400 hover:text-white transition-colors"
            >
              ← Leads
            </Link>
            <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Owner
            </span>
          </div>
          <div className="text-xs text-zinc-400">Lead detail</div>
        </div>

        {/* Content */}
        <div className="px-6 pt-4 pb-3">
          {loading ? (
            <div className="text-sm text-zinc-300">Loading lead...</div>
          ) : error ? (
            <div className="text-sm text-red-400">{error}</div>
          ) : !lead ? (
            <div className="text-sm text-zinc-300">Lead not found.</div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center text-sm font-semibold">
                  {lead.full_name
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase() || "LD"}
                </div>
                <div className="flex-1">
                  <h1 className="text-lg font-semibold leading-tight">
                    {lead.full_name}
                  </h1>
                  <div className="mt-1 text-[11px] text-zinc-400 flex flex-wrap gap-x-2 gap-y-0.5">
                    <span>{lead.primary_phone}</span>
                    {(lead.city || lead.state) && (
                      <>
                        <span className="opacity-40">•</span>
                        <span>
                          {[lead.city, lead.state].filter(Boolean).join(", ")}
                        </span>
                      </>
                    )}
                    {lead.lead_source && (
                      <>
                        <span className="opacity-40">•</span>
                        <span>{lead.lead_source}</span>
                      </>
                    )}
                  </div>
                  {lead.email && (
                    <div className="mt-1 text-[11px] text-zinc-400">
                      Email: {lead.email}
                    </div>
                  )}
                  {lead.preferred_contact_channel && (
                    <div className="mt-0.5 text-[11px] text-zinc-400">
                      Prefers: {lead.preferred_contact_channel}
                    </div>
                  )}
                </div>
              </div>

              {/* Main CTA */}
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleConvert}
                  disabled={converting}
                  className="w-full inline-flex items-center justify-center rounded-2xl bg-white text-black text-sm font-medium py-3 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {converting ? "Converting..." : "Convert to client + property"}
                </button>
                <p className="text-[11px] text-zinc-400">
                  This will create a new Client using this lead&apos;s contact
                  info and a minimal &quot;Main Property&quot; using city/state.
                  Later you can refine address, structure, access codes and
                  pets.
                </p>

                {convertMessage && (
                  <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 px-3 py-2 text-[11px] text-emerald-200">
                    {convertMessage}
                  </div>
                )}
                {error && !loading && (
                  <div className="rounded-2xl bg-red-500/15 border border-red-500/40 px-3 py-2 text-[11px] text-red-200">
                    {error}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="mt-4 rounded-3xl bg-zinc-900/70 border border-zinc-800 px-4 py-3 text-[11px] text-zinc-300">
                <div className="font-medium mb-1.5">Notes from this lead</div>
                <p className="text-zinc-400">
                  {lead.notes?.trim()
                    ? lead.notes
                    : "You can store call notes or special context inside the lead. After converting, you can move important info to the Client notes and cleaning preferences."}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

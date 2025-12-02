"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type LeadStatus = "New" | "Contacted" | "Quoted" | "Won" | "Lost";

type Lead = {
  id: number;
  fullName: string;
  primaryPhone?: string;
  city?: string;
  zipCode?: string;
  leadSource?: string;
  leadStatus: LeadStatus;
  createdAt?: string;
  lastContactAt?: string | null;
};

const STATUS_COLUMNS: { key: LeadStatus; label: string; hint: string }[] = [
  {
    key: "New",
    label: "New",
    hint: "Never contacted yet.",
  },
  {
    key: "Contacted",
    label: "Contacted",
    hint: "You spoke, no quote yet.",
  },
  {
    key: "Quoted",
    label: "Quoted",
    hint: "Quote sent, waiting.",
  },
  {
    key: "Won",
    label: "Won",
    hint: "Ready to schedule.",
  },
  {
    key: "Lost",
    label: "Lost",
    hint: "Optional reactivation.",
  },
];

function initials2(fullName: string) {
  const trimmed = fullName.trim();
  if (!trimmed) return "--";
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) {
    const letters = parts[0];
    return (letters[0] ?? "-").toUpperCase() + (letters[1] ?? "").toUpperCase();
  }
  return (
    (parts[0][0] ?? "-").toUpperCase() +
    (parts[1][0] ?? "").toUpperCase()
  );
}

function shortLocation(city?: string, zipCode?: string) {
  if (city && zipCode) return `${city} · ${zipCode}`;
  if (city) return city;
  if (zipCode) return zipCode;
  return "No city yet";
}

function daysSince(iso?: string | null) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "today";
  if (diffDays === 1) return "1 day ago";
  return `${diffDays} days ago`;
}

function nextActionForStatus(status: LeadStatus): string {
  if (status === "New") return "Call first time";
  if (status === "Contacted") return "Follow up";
  if (status === "Quoted") return "Follow up quote";
  if (status === "Won") return "Schedule first job";
  if (status === "Lost") return "Reactivate (optional)";
  return "Review";
}

function statusColor(status: LeadStatus) {
  switch (status) {
    case "New":
      return "bg-sky-500/20 text-sky-100 border-sky-400/60";
    case "Contacted":
      return "bg-indigo-500/20 text-indigo-100 border-indigo-400/70";
    case "Quoted":
      return "bg-amber-500/20 text-amber-100 border-amber-400/70";
    case "Won":
      return "bg-emerald-500/20 text-emerald-100 border-emerald-400/70";
    case "Lost":
      return "bg-rose-500/15 text-rose-100 border-rose-400/60";
    default:
      return "bg-white/10 text-white border-white/20";
  }
}

export default function OwnerLeadsPipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadLeads = async () => {
      setLoading(true);
      setError(null);
      try {
        // backend pode mandar array simples ou { data: [...] }
        const res = await fetch("/api/leads?view=pipeline");
        if (!res.ok) throw new Error("Failed to load leads.");
        const json = await res.json();
        const items: Lead[] = Array.isArray(json) ? json : json.data ?? [];
        setLeads(items);
      } catch (err: any) {
        console.error(err);
        setError("Could not load leads pipeline.");
        setLeads([]);
      } finally {
        setLoading(false);
      }
    };

    loadLeads();
  }, []);

  const grouped = useMemo(() => {
    const base: Record<LeadStatus, Lead[]> = {
      New: [],
      Contacted: [],
      Quoted: [],
      Won: [],
      Lost: [],
    };
    for (const lead of leads) {
      const status = (lead.leadStatus as LeadStatus) || "New";
      if (!base[status]) {
        base.New.push(lead);
      } else {
        base[status].push(lead);
      }
    }
    (Object.keys(base) as LeadStatus[]).forEach((key) => {
      base[key] = base[key].slice().sort((a, b) => {
        const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return db - da;
      });
    });
    return base;
  }, [leads]);

  function openLeadDetail(id: number) {
    window.location.href = `/owner/leads/${id}`;
  }

  function openNewLead() {
    window.location.href = "/owner/leads/new";
  }

  function telHref(phone?: string) {
    if (!phone) return undefined;
    const digits = phone.replace(/[^\d+]/g, "");
    return digits ? `tel:${digits}` : undefined;
  }

  function whatsappHref(phone?: string) {
    if (!phone) return undefined;
    const digits = phone.replace(/[^\d]/g, "");
    if (!digits) return undefined;
    return `https://wa.me/${digits}`;
  }

  function smsHref(phone?: string) {
    if (!phone) return undefined;
    const digits = phone.replace(/[^\d+]/g, "");
    return digits ? `sms:${digits}` : undefined;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#090c1f] via-[#141b3b] to-[#3a1a66] text-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-6xl flex items-center justify-center">
        <div className="relative w-full">
          {/* Glow */}
          <div className="pointer-events-none absolute inset-x-10 -top-10 h-44 rounded-[40px] bg-white/15 blur-3xl" />

          {/* Phone-style container */}
          <div className="relative rounded-[40px] border border-white/20 bg-white/10 backdrop-blur-2xl shadow-[0_28px_90px_rgba(0,0,0,0.75)] overflow-hidden">
            {/* Header */}
            <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-white/15 bg-black/20">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-white/70">
                  Leads
                </p>
                <p className="text-sm text-white/85">
                  Simple pipeline. One glance, one next action.
                </p>
              </div>
              <Button
                type="button"
                className="rounded-full h-10 px-4 text-xs font-medium"
                onClick={openNewLead}
              >
                + New smart quote
              </Button>
            </div>

            {/* Info line */}
            <div className="px-6 pt-3 pb-1 text-xs">
              {loading && (
                <p className="text-white/70 text-[11px]">
                  Loading leads pipeline…
                </p>
              )}
              {!loading && error && (
                <p className="text-rose-200 text-[11px]">
                  {error} You can still create new leads above.
                </p>
              )}
            </div>

            {/* PIPELINE – SCROLL HORIZONTAL */}
            <div className="px-4 pb-5 pt-1">
              <div className="overflow-x-auto">
                <div className="flex gap-3 min-w-max pb-2">
                  {STATUS_COLUMNS.map((column) => {
                    const items = grouped[column.key] || [];
                    const isInactive =
                      column.key === "Lost" && items.length === 0;

                    return (
                      <Card
                        key={column.key}
                        className={`w-[230px] md:w-[250px] lg:w-[260px] rounded-[26px] border-white/18 bg-white/8 backdrop-blur-xl flex flex-col ${
                          isInactive ? "opacity-60" : ""
                        }`}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between gap-2">
                            <CardTitle className="text-xs font-semibold">
                              {column.label}
                            </CardTitle>
                            <span className="rounded-full bg-white/12 text-[10px] px-2 py-0.5">
                              {items.length}
                            </span>
                          </div>
                          <CardDescription className="text-[10px] text-white/60">
                            {column.hint}
                          </CardDescription>
                        </CardHeader>

                        <Separator className="mx-4 mb-2 mt-0 opacity-40" />

                        <CardContent className="flex-1 overflow-y-auto max-h-[360px] space-y-2 pr-1">
                          {items.length === 0 ? (
                            <div className="py-4 text-[11px] text-white/45 text-center">
                              No leads in this step.
                            </div>
                          ) : (
                            items.map((lead) => {
                              const lastContact = daysSince(
                                lead.lastContactAt || lead.createdAt
                              );
                              const nextAction = nextActionForStatus(
                                lead.leadStatus
                              );

                              return (
                                <button
                                  key={lead.id}
                                  type="button"
                                  className="w-full text-left rounded-2xl bg-white/10 border border-white/18 px-3 py-2.5 text-xs flex flex-col gap-1.5 hover:bg-white/16 transition"
                                  onClick={() => openLeadDetail(lead.id)}
                                >
                                  {/* top row */}
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <div className="h-7 w-7 rounded-2xl bg-white/20 flex items-center justify-center text-[11px] font-semibold">
                                        {initials2(lead.fullName)}
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-[12px] font-medium truncate">
                                          {lead.fullName}
                                        </div>
                                        <div className="text-[10px] text-white/65 truncate">
                                          {shortLocation(
                                            lead.city,
                                            lead.zipCode
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                    <span
                                      className={
                                        "ml-1 border text-[9px] rounded-full px-2 py-0.5 " +
                                        statusColor(lead.leadStatus)
                                      }
                                    >
                                      {lead.leadStatus}
                                    </span>
                                  </div>

                                  {/* middle */}
                                  <div className="flex items-center justify-between gap-2 text-[10px] text-white/65">
                                    <span className="truncate">
                                      {lead.leadSource || "Source: Other"}
                                    </span>
                                    <span className="opacity-80">
                                      {lastContact
                                        ? `Last: ${lastContact}`
                                        : "No contact yet"}
                                    </span>
                                  </div>

                                  {/* bottom */}
                                  <div className="mt-1 flex flex-col gap-1.5">
                                    <div className="rounded-full bg-white/14 px-2 py-1 text-[10px] text-white flex items-center justify-between">
                                      <span>{nextAction}</span>
                                      <span className="text-[9px] opacity-75">
                                        Tap for details
                                      </span>
                                    </div>
                                    <div className="flex gap-1.5">
                                      {telHref(lead.primaryPhone) && (
                                        <a
                                          href={telHref(lead.primaryPhone)}
                                          onClick={(e) => e.stopPropagation()}
                                          className="flex-1 rounded-full bg-white/18 px-2 py-1 text-[10px] text-center hover:bg-white/26 transition"
                                        >
                                          Call
                                        </a>
                                      )}
                                      {smsHref(lead.primaryPhone) && (
                                        <a
                                          href={smsHref(lead.primaryPhone)}
                                          onClick={(e) => e.stopPropagation()}
                                          className="flex-1 rounded-full bg-white/12 px-2 py-1 text-[10px] text-center hover:bg-white/20 transition"
                                        >
                                          Text
                                        </a>
                                      )}
                                      {whatsappHref(lead.primaryPhone) && (
                                        <a
                                          href={whatsappHref(lead.primaryPhone)}
                                          target="_blank"
                                          rel="noreferrer"
                                          onClick={(e) => e.stopPropagation()}
                                          className="flex-1 rounded-full bg-emerald-500/25 px-2 py-1 text-[10px] text-center hover:bg-emerald-500/35 transition"
                                        >
                                          WhatsApp
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom fake nav */}
            <div className="px-6 pb-4 pt-2 border-t border-white/15 bg-black/20">
              <div className="flex items-center justify-between text-[11px] text-white/65">
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="h-7 w-7 rounded-2xl bg-white/10 flex items-center justify-center text-[12px]">
                    H
                  </div>
                  <span>Home</span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="h-7 w-7 rounded-2xl bg-white/18 flex items-center justify-center text-[12px]">
                    L
                  </div>
                  <span>Leads</span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="h-7 w-7 rounded-2xl bg-white/10 flex items-center justify-center text-[12px]">
                    S
                  </div>
                  <span>Schedule</span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="h-7 w-7 rounded-2xl bg-white/10 flex items-center justify-center text-[12px]">
                    C
                  </div>
                  <span>Clients</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> 
    </div>
  );
}

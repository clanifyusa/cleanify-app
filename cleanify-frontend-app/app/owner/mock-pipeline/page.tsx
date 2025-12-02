"use client";

type PipelineStageKey = "Lead" | "Client" | "Property" | "Job" | "Invoice";

type PipelineStageCard = {
  key: PipelineStageKey;
  label: string;
  shortLabel: string;
  description: string;
  count: number;
};

type LeadMock = {
  id: number;
  name: string;
  source: string;
  city: string;
  status: string;
};

type ClientMock = {
  id: number;
  name: string;
  properties: number;
  city: string;
};

type PropertyMock = {
  id: number;
  label: string;
  city: string;
  type: string;
};

type JobMock = {
  id: number;
  label: string;
  dateISO: string;
  blockLabel: string;
  status: string;
};

type InvoiceMock = {
  id: number;
  clientName: string;
  amountCents: number;
  status: "Pending" | "Paid" | "Overdue";
};

const PIPELINE_CARDS: PipelineStageCard[] = [
  {
    key: "Lead",
    label: "Leads",
    shortLabel: "Lead",
    description: "New people asking for cleaning.",
    count: 3,
  },
  {
    key: "Client",
    label: "Clients",
    shortLabel: "Client",
    description: "Leads that accepted a quote.",
    count: 3,
  },
  {
    key: "Property",
    label: "Properties",
    shortLabel: "Home",
    description: "Homes or Airbnbs linked to clients.",
    count: 4,
  },
  {
    key: "Job",
    label: "Jobs",
    shortLabel: "Job",
    description: "Scheduled visits for cleaners.",
    count: 5,
  },
  {
    key: "Invoice",
    label: "Invoices",
    shortLabel: "Money",
    description: "What you bill and receive.",
    count: 4,
  },
];

const SAMPLE_LEADS: LeadMock[] = [
  {
    id: 1001,
    name: "John Doe",
    source: "Google Local Ads",
    city: "Orlando, FL",
    status: "New",
  },
  {
    id: 1002,
    name: "Sarah Johnson",
    source: "Referral",
    city: "Miami, FL",
    status: "Contacted",
  },
  {
    id: 1003,
    name: "Alex Brown",
    source: "Website form",
    city: "Tampa, FL",
    status: "Quoted",
  },
];

const SAMPLE_CLIENTS: ClientMock[] = [
  {
    id: 2001,
    name: "John Doe",
    properties: 2,
    city: "Orlando, FL",
  },
  {
    id: 2002,
    name: "Sarah Johnson",
    properties: 1,
    city: "Miami, FL",
  },
  {
    id: 2003,
    name: "Alex Brown",
    properties: 1,
    city: "Tampa, FL",
  },
];

const SAMPLE_PROPERTIES: PropertyMock[] = [
  {
    id: 3001,
    label: "Airbnb #1 · Orlando",
    city: "Orlando, FL",
    type: "Short-term rental",
  },
  {
    id: 3002,
    label: "Lake House · Orlando",
    city: "Orlando, FL",
    type: "Vacation home",
  },
  {
    id: 3003,
    label: "Condo #502 · Miami",
    city: "Miami, FL",
    type: "Condo",
  },
  {
    id: 3004,
    label: "Townhouse · Tampa",
    city: "Tampa, FL",
    type: "Townhouse",
  },
];

const SAMPLE_JOBS: JobMock[] = [
  {
    id: 4001,
    label: "Airbnb #1 · Standard clean",
    dateISO: "2025-11-22",
    blockLabel: "Block 1 · Morning",
    status: "Scheduled",
  },
  {
    id: 4002,
    label: "Lake House · Deep clean",
    dateISO: "2025-11-22",
    blockLabel: "Block 2 · Midday",
    status: "In progress",
  },
  {
    id: 4003,
    label: "Condo #502 · Turnover",
    dateISO: "2025-11-23",
    blockLabel: "Block 3 · Afternoon",
    status: "Completed",
  },
  {
    id: 4004,
    label: "Townhouse · Standard clean",
    dateISO: "2025-11-24",
    blockLabel: "Block 4 · Evening",
    status: "Scheduled",
  },
  {
    id: 4005,
    label: "Airbnb #1 · Quick clean",
    dateISO: "2025-11-25",
    blockLabel: "Block 2 · Midday",
    status: "Pending",
  },
];

const SAMPLE_INVOICES: InvoiceMock[] = [
  {
    id: 5001,
    clientName: "John Doe",
    amountCents: 18000,
    status: "Pending",
  },
  {
    id: 5002,
    clientName: "Sarah Johnson",
    amountCents: 22000,
    status: "Paid",
  },
  {
    id: 5003,
    clientName: "Alex Brown",
    amountCents: 15000,
    status: "Overdue",
  },
  {
    id: 5004,
    clientName: "John Doe",
    amountCents: 8000,
    status: "Paid",
  },
];

function formatMoney(amountCents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amountCents / 100);
}

function getInvoiceStatusBadgeClasses(
  status: InvoiceMock["status"]
): string {
  switch (status) {
    case "Paid":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Overdue":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "Pending":
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export default function OwnerMockPipelinePage() {
  const totalLeads = SAMPLE_LEADS.length;
  const totalClients = SAMPLE_CLIENTS.length;
  const totalProperties = SAMPLE_PROPERTIES.length;
  const totalJobs = SAMPLE_JOBS.length;
  const totalInvoices = SAMPLE_INVOICES.length;

  const totalInvoicedCents = SAMPLE_INVOICES.reduce(
    (sum, inv) => sum + inv.amountCents,
    0
  );
  const totalPaidCents = SAMPLE_INVOICES.filter(
    (inv) => inv.status === "Paid"
  ).reduce((sum, inv) => sum + inv.amountCents, 0);

  return (
    <div className="space-y-4">
      {/* HERO */}
      <section className="rounded-3xl bg-gradient-to-r from-[#22C55E] via-[#0EA5E9] to-[#6366F1] px-4 py-4 shadow-[0_20px_48px_rgba(56,189,248,0.7)] text-white">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">
          Owner · Cleanify MVP pipeline (mock)
        </p>
        <h2 className="text-sm font-semibold mt-1">
          Visual pipeline: from lead to invoice.
        </h2>
        <p className="text-[11px] mt-1 text-white/90">
          This screen is 100% mock. It does not call the backend. It only
          shows how the data flows from leads to clients, properties,
          jobs and invoices in the Cleanify MVP.
        </p>

        <div className="mt-3 grid grid-cols-3 gap-3 text-[11px]">
          <div className="rounded-2xl bg-white/10 border border-white/30 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-emerald-50 font-semibold">
                Leads → Clients
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-emerald-200 to-lime-200" />
            </div>
            <div className="mt-1 text-[15px] font-semibold">
              {totalLeads} → {totalClients}
            </div>
            <div className="mt-1 text-[10px] text-emerald-50/95">
              People that found your company vs clients you work with.
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-sky-200/80 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-sky-50 font-semibold">
                Jobs
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-sky-200 to-cyan-200" />
            </div>
            <div className="mt-1 text-[15px] font-semibold">
              {totalJobs}
            </div>
            <div className="mt-1 text-[10px] text-sky-50/95">
              Visits assigned to cleaners in the calendar.
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-amber-200/80 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-50 font-semibold">
                Invoiced vs paid
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-amber-200 to-orange-200" />
            </div>
            <div className="mt-1 text-[15px] font-semibold">
              {formatMoney(totalPaidCents)}
            </div>
            <div className="mt-1 text-[10px] text-amber-50/95">
              Out of {formatMoney(totalInvoicedCents)} total invoiced.
            </div>
          </div>
        </div>
      </section>

      {/* PIPELINE STRIP */}
      <section className="rounded-3xl bg-white border border-violet-100 px-4 py-4 shadow-sm space-y-3">
        <div>
          <p className="text-xs font-semibold text-slate-900">
            Pipeline overview
          </p>
          <p className="text-[11px] text-slate-500">
            This is how one booking travels inside Cleanify: a person becomes a
            lead, then a client, then we attach properties, jobs and invoices.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 items-stretch">
          {PIPELINE_CARDS.map((card, index) => (
            <div
              key={`${card.key}-${index}`}
              className="flex-1 min-w-[120px] rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-slate-50 px-3 py-2 shadow-[0_16px_32px_rgba(15,23,42,0.35)] border border-slate-700/80"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-2xl bg-slate-950 border border-slate-600 flex items-center justify-center text-[10px] font-semibold">
                    {card.shortLabel.slice(0, 1)}
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold">
                      {card.label}
                    </p>
                    <p className="text-[10px] text-slate-300">
                      {card.count} records
                    </p>
                  </div>
                </div>
                {index < PIPELINE_CARDS.length - 1 && (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 border border-slate-600 text-[11px]">
                    →
                  </span>
                )}
              </div>
              <p className="mt-1 text-[10px] text-slate-300">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* DETAILS LISTS */}
      <section className="rounded-3xl bg-white border border-slate-100 px-4 py-4 shadow-sm space-y-3">
        <p className="text-xs font-semibold text-slate-900">
          Sample data for this pipeline (mock only)
        </p>
        <p className="text-[11px] text-slate-500">
          These cards are just examples to debug the UX and visual structure.
          Real data will come from PostgreSQL + /api endpoints.
        </p>

        <div className="grid grid-cols-2 gap-3 text-[11px]">
          {/* Leads column */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-slate-700">
              Leads
            </p>
            {SAMPLE_LEADS.map((lead) => (
              <div
                key={`lead-${lead.id}`}
                className="rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-2xl bg-slate-900 text-white text-[9px] font-semibold flex items-center justify-center">
                      L
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-slate-900">
                        {lead.name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {lead.city}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2 py-[2px] text-[9px] text-slate-500">
                    {lead.status}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500">
                  Source: {lead.source}
                </p>
              </div>
            ))}
          </div>

          {/* Clients column */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-slate-700">
              Clients
            </p>
            {SAMPLE_CLIENTS.map((client) => (
              <div
                key={`client-${client.id}`}
                className="rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-2xl bg-slate-900 text-white text-[9px] font-semibold flex items-center justify-center">
                      C
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-slate-900">
                        {client.name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {client.city}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-[2px] text-[9px] text-emerald-700">
                    {client.properties} properties
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-[11px]">
          {/* Properties column */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-slate-700">
              Properties
            </p>
            {SAMPLE_PROPERTIES.map((property) => (
              <div
                key={`property-${property.id}`}
                className="rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2 space-y-1"
              >
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-2xl bg-slate-900 text-white text-[9px] font-semibold flex items-center justify-center">
                    H
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-900">
                      {property.label}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {property.city} · {property.type}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Jobs + invoices column */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-slate-700">
              Jobs & invoices
            </p>

            {SAMPLE_JOBS.slice(0, 3).map((job, index) => (
              <div
                key={`job-${job.id}-${index}`}
                className="rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold text-slate-900">
                    {job.label}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2 py-[2px] text-[9px] text-slate-600">
                    {job.status}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500">
                  {job.dateISO} · {job.blockLabel}
                </p>
              </div>
            ))}

            <div className="rounded-2xl bg-slate-900 text-slate-50 border border-slate-700 px-3 py-2 space-y-1">
              <p className="text-[11px] font-semibold">
                Invoices snapshot
              </p>
              {SAMPLE_INVOICES.map((inv, index) => (
                <div
                  key={`invoice-${inv.id}-${index}`}
                  className="mt-1 flex items-center justify-between gap-2 text-[10px]"
                >
                  <span className="truncate">
                    {inv.clientName}
                  </span>
                  <span className="font-semibold">
                    {formatMoney(inv.amountCents)}
                  </span>
                  <span
                    className={[
                      "inline-flex items-center gap-1 px-2 py-[1px] rounded-full border text-[9px]",
                      getInvoiceStatusBadgeClasses(inv.status),
                    ].join(" ")}
                  >
                    {inv.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = "http://localhost:4000";

type InvoiceStatus = "Pending" | "Paid" | "Overdue";

type InvoiceSummary = {
  id: number;
  clientName: string;
  propertyLabel: string;
  status: InvoiceStatus;
  amountCents: number;
  dueDateISO: string;
  createdAtISO: string;
};

type InvoiceListResponse = {
  data?: InvoiceSummary[];
  items?: InvoiceSummary[];
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
  };
};

const SAMPLE_INVOICES: InvoiceSummary[] = [
  {
    id: 5001,
    clientName: "John Doe",
    propertyLabel: "Airbnb #1 · Miami, FL",
    status: "Pending",
    amountCents: 18000,
    dueDateISO: "2025-11-25",
    createdAtISO: "2025-11-20",
  },
  {
    id: 5002,
    clientName: "Sarah Johnson",
    propertyLabel: "Lake House · Orlando, FL",
    status: "Paid",
    amountCents: 22000,
    dueDateISO: "2025-11-18",
    createdAtISO: "2025-11-15",
  },
  {
    id: 5003,
    clientName: "Alex Brown",
    propertyLabel: "Condo #502 · Tampa, FL",
    status: "Overdue",
    amountCents: 15000,
    dueDateISO: "2025-11-10",
    createdAtISO: "2025-11-05",
  },
  {
    id: 5004,
    clientName: "Maria Garcia",
    propertyLabel: "Townhouse · Miami, FL",
    status: "Pending",
    amountCents: 20000,
    dueDateISO: "2025-11-26",
    createdAtISO: "2025-11-21",
  },
];

function formatMoney(amountCents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amountCents / 100);
}

function formatShortDate(iso: string): string {
  if (!iso) return "";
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

function getStatusBadgeClasses(status: InvoiceStatus): string {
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

function getStatusLabel(status: InvoiceStatus): string {
  switch (status) {
    case "Paid":
      return "Paid";
    case "Pending":
      return "Pending";
    case "Overdue":
      return "Overdue";
    default:
      return status;
  }
}

export default function OwnerFinancesPage() {
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setErrorMsg(null);

        const res = await fetch(`${API_BASE_URL}/api/invoices`);

        if (!res.ok) {
          setErrorMsg(
            "Invoices endpoint is not ready yet. Showing mock data so you can test the UI."
          );
          setInvoices(SAMPLE_INVOICES);
          return;
        }

        const json = (await res.json()) as InvoiceListResponse;

        const list: InvoiceSummary[] = Array.isArray(json.items)
          ? json.items
          : Array.isArray(json.data)
          ? (json.data as InvoiceSummary[])
          : [];

        if (!list || list.length === 0) {
          setErrorMsg(
            "No invoices found in the backend. Showing mock data so you can test the UI."
          );
          setInvoices(SAMPLE_INVOICES);
          return;
        }

        setInvoices(list);
      } catch {
        setErrorMsg(
          "Could not reach /api/invoices. Showing mock data so you can test the UI."
        );
        setInvoices(SAMPLE_INVOICES);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const totalInvoices = invoices.length;
  const totalAmountCents = useMemo(
    () => invoices.reduce((sum, inv) => sum + inv.amountCents, 0),
    [invoices]
  );
  const pendingAmountCents = useMemo(
    () =>
      invoices
        .filter((inv) => inv.status === "Pending")
        .reduce((sum, inv) => sum + inv.amountCents, 0),
    [invoices]
  );
  const overdueAmountCents = useMemo(
    () =>
      invoices
        .filter((inv) => inv.status === "Overdue")
        .reduce((sum, inv) => sum + inv.amountCents, 0),
    [invoices]
  );
  const paidAmountCents = useMemo(
    () =>
      invoices
        .filter((inv) => inv.status === "Paid")
        .reduce((sum, inv) => sum + inv.amountCents, 0),
    [invoices]
  );

  return (
    <div className="space-y-4">
      {/* HERO */}
      <section className="rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#6366F1] px-4 py-4 shadow-[0_22px_50px_rgba(15,23,42,0.9)] text-slate-50">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Owner · Money
        </p>
        <h2 className="text-sm font-semibold mt-1">
          Invoices, what is paid and what is still open.
        </h2>
        <p className="text-[11px] mt-1 text-slate-300">
          This is a mock-friendly view that already reads from /api/invoices if
          the backend is available.
        </p>

        <div className="mt-3 grid grid-cols-3 gap-3 text-[11px]">
          <div className="rounded-2xl bg-slate-950/80 border border-slate-700 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-300 font-semibold">
                Total invoices
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-slate-200 to-slate-400" />
            </div>
            <div className="mt-1 text-[15px] font-semibold text-slate-50">
              {totalInvoices}
            </div>
            <div className="mt-1 text-[10px] text-slate-400">
              Documents in this list
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/80 border border-emerald-600/70 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-emerald-300 font-semibold">
                Paid
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-emerald-400 to-lime-300" />
            </div>
            <div className="mt-1 text-[15px] font-semibold text-slate-50">
              {formatMoney(paidAmountCents)}
            </div>
            <div className="mt-1 text-[10px] text-emerald-100/80">
              Already received
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/80 border border-amber-500/70 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-300 font-semibold">
                Open & overdue
              </span>
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-amber-400 to-rose-300" />
            </div>
            <div className="mt-1 text-[15px] font-semibold text-slate-50">
              {formatMoney(pendingAmountCents + overdueAmountCents)}
            </div>
            <div className="mt-1 text-[10px] text-amber-100/80">
              Pending or overdue
            </div>
          </div>
        </div>

        {loading && (
          <p className="mt-2 text-[11px] text-slate-300">
            Loading invoices from backend…
          </p>
        )}
        {errorMsg && (
          <p className="mt-1 text-[11px] text-amber-300">{errorMsg}</p>
        )}
      </section>

      {/* LISTA DE FATURAS */}
      <section className="rounded-3xl bg-white border border-slate-100 px-4 py-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Invoices list
            </p>
            <p className="text-[11px] text-slate-500">
              Scroll to see more. In the full version you will be able to filter
              by status and date.
            </p>
          </div>
        </div>

        <div className="max-h-[420px] overflow-y-auto pr-1 space-y-2">
          {invoices.map((invoice, index) => {
            const key = `invoice-${invoice.id}-${index}`;
            const statusLabel = getStatusLabel(invoice.status);
            const statusClasses = getStatusBadgeClasses(invoice.status);

            return (
              <div
                key={key}
                className="rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2.5 flex items-start justify-between gap-3 text-[11px]"
              >
                <div className="flex items-start gap-2 min-w-0">
                  <div className="mt-0.5 h-7 w-7 rounded-2xl bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-center">
                    $
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-900 truncate">
                      {invoice.clientName}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {invoice.propertyLabel}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Created {formatShortDate(invoice.createdAtISO)} · Due{" "}
                      {formatShortDate(invoice.dueDateISO)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-[11px] font-semibold text-slate-900">
                    {formatMoney(invoice.amountCents)}
                  </span>
                  <span
                    className={[
                      "inline-flex items-center gap-1 px-2 py-[2px] rounded-full border text-[9px] font-semibold",
                      statusClasses,
                    ].join(" ")}
                  >
                    {statusLabel}
                  </span>
                </div>
              </div>
            );
          })}

          {invoices.length === 0 && !loading && (
            <p className="text-[11px] text-slate-400">
              No invoices available to show.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

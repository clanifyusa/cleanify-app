import React from "react";
import Link from "next/link";

export const dynamic = "force-dynamic";

type ApiQuote = {
  id: number;
  client_id: number;
  property_id: number;
  lead_id: number | null;
  service_type: string;
  frequency: string;
  condition_level: string;
  bedrooms: number | null;
  bathrooms: number | null;
  half_bathrooms: number | null;
  square_feet: number | null;
  size_category: string | null;
  base_labor_hours: string | number;
  base_rate_per_hour: string | number;
  labor_cost: string | number;
  extras_cost: string | number;
  condition_multiplier: string | number;
  condition_adjustment_amount: string | number;
  subtotal_before_discounts: string | number;
  frequency_discount_amount: string | number;
  prepay_discount_amount: string | number;
  total_price: string | number;
  applied_minimum_service_price: string | number | null;
  status: string;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
};

type ApiExtra = {
  id: number;
  quote_id: number;
  extra_code: string;
  quantity: string | number;
  unit_price: string | number;
  total_price: string | number;
};

type QuoteDetailResponse = {
  quote: ApiQuote;
  extras: ApiExtra[];
};

async function fetchQuote(id: string): Promise<QuoteDetailResponse> {
  const res = await fetch(`http://localhost:4000/api/quotes/${id}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Failed to load quote:", res.status, await res.text());
    throw new Error("Failed to load quote");
  }

  return res.json();
}

function formatMoney(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "$0.00";
  const num =
    typeof value === "string" ? Number.parseFloat(value) : Number(value);
  if (Number.isNaN(num)) return "$0.00";
  return `$${num.toFixed(2)}`;
}

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function prettyServiceType(serviceType: string): string {
  switch (serviceType) {
    case "StandardCleaning":
      return "Standard cleaning";
    case "DeepCleaning":
      return "Deep cleaning";
    case "MoveInCleaning":
      return "Move-in cleaning";
    case "MoveOutCleaning":
      return "Move-out cleaning";
    case "PostConstructionCleaning":
      return "Post-construction";
    case "AirbnbTurnover":
      return "Airbnb turnover";
    case "OfficeCleaning":
      return "Office cleaning";
    case "SalonCleaning":
      return "Salon cleaning";
    case "RestaurantCleaning":
      return "Restaurant cleaning";
    default:
      return serviceType;
  }
}

function prettyFrequency(freq: string): string {
  switch (freq) {
    case "Weekly":
      return "Weekly";
    case "BiWeekly":
      return "Every 2 weeks";
    case "Monthly":
      return "Monthly";
    case "OneTime":
    default:
      return "One time";
  }
}

function prettyCondition(level: string): string {
  switch (level) {
    case "Light":
      return "Light";
    case "Heavy":
      return "Heavy";
    case "VeryHeavy":
      return "Very heavy";
    case "Normal":
    default:
      return "Normal";
  }
}

export default async function QuoteDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const { quote, extras } = await fetchQuote(id);

  const total = formatMoney(quote.total_price);
  const labor = formatMoney(quote.labor_cost);
  const extrasTotal = formatMoney(quote.extras_cost);
  const subtotalBefore = formatMoney(quote.subtotal_before_discounts);
  const conditionAdj = formatMoney(quote.condition_adjustment_amount);
  const freqDiscount = formatMoney(quote.frequency_discount_amount);
  const prepayDiscount = formatMoney(quote.prepay_discount_amount);
  const minApplied = quote.applied_minimum_service_price
    ? formatMoney(quote.applied_minimum_service_price)
    : null;

  const structureParts: string[] = [];
  if (quote.bedrooms != null)
    structureParts.push(`${quote.bedrooms} bd`);
  if (quote.bathrooms != null)
    structureParts.push(`${quote.bathrooms} ba`);
  if (quote.square_feet != null)
    structureParts.push(`${quote.square_feet} sq ft`);
  if (quote.size_category)
    structureParts.push(String(quote.size_category));

  const structureSummary =
    structureParts.length > 0 ? structureParts.join(" • ") : null;

  const clientLink = `/owner/clients/${quote.client_id}`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-900 via-black to-zinc-900 text-white">
      {/* Phone frame */}
      <div className="w-full max-w-md rounded-[40px] border border-white/10 bg-black/80 shadow-[0_0_80px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Top bar */}
        <div className="px-6 pt-5 pb-3 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link
              href={clientLink}
              className="text-xs text-zinc-400 hover:text-white transition-colors"
            >
              ← Client
            </Link>
            <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Owner
            </span>
          </div>
          <div className="text-xs text-zinc-400">Quote #{quote.id}</div>
        </div>

        {/* Header summary */}
        <div className="px-6 pt-4 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-[0.15em] text-zinc-400 mb-1">
                {prettyServiceType(quote.service_type)}
              </div>
              <div className="text-3xl font-semibold tracking-tight">
                {total}
              </div>
              <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-zinc-300">
                <span className="rounded-full bg-zinc-900 border border-zinc-700 px-2 py-0.5">
                  {prettyFrequency(quote.frequency)}
                </span>
                <span className="rounded-full bg-zinc-900 border border-zinc-700 px-2 py-0.5">
                  Condition: {prettyCondition(quote.condition_level)}
                </span>
                {structureSummary && (
                  <span className="rounded-full bg-zinc-900 border border-zinc-700 px-2 py-0.5">
                    {structureSummary}
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 text-[11px] text-zinc-400">
              <span
                className={`px-2 py-0.5 rounded-full border ${
                  quote.status === "Accepted"
                    ? "border-emerald-400/60 text-emerald-300"
                    : quote.status === "Sent"
                    ? "border-sky-400/60 text-sky-300"
                    : quote.status === "Rejected"
                    ? "border-red-400/60 text-red-300"
                    : "border-zinc-600 text-zinc-300"
                }`}
              >
                {quote.status}
              </span>
              <span>{formatDate(quote.created_at)}</span>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="px-4 pb-6 pt-1 max-h-[520px] overflow-y-auto space-y-4">
          {/* Price breakdown */}
          <section className="rounded-3xl bg-zinc-900/70 border border-zinc-800 px-4 py-3 space-y-2 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="text-zinc-300">Base labor</span>
              <span className="font-medium">{labor}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-300">Extras</span>
              <span className="font-medium">{extrasTotal}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>
                Condition multiplier (
                {Number(quote.condition_multiplier).toFixed(2)}x)
              </span>
              <span>{conditionAdj}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Subtotal before discounts</span>
              <span>{subtotalBefore}</span>
            </div>
            <div className="flex items-center justify-between text-emerald-200/90">
              <span>Frequency discount</span>
              <span>-{freqDiscount}</span>
            </div>
            {Number(quote.prepay_discount_amount) > 0 && (
              <div className="flex items-center justify-between text-emerald-200/90">
                <span>Prepay discount</span>
                <span>-{prepayDiscount}</span>
              </div>
            )}
            {minApplied && (
              <div className="flex items-center justify-between text-amber-200/90">
                <span>Minimum applied</span>
                <span>{minApplied}</span>
              </div>
            )}
            <div className="border-t border-zinc-800 mt-2 pt-2 flex items-center justify-between">
              <span className="text-zinc-300">Final price</span>
              <span className="text-lg font-semibold">{total}</span>
            </div>
            <p className="mt-1 text-[10px] text-zinc-500">
              Pricing engine uses Cleanify USA rules: service type, home
              condition, extras, frequency and minimums.
            </p>
          </section>

          {/* Extras list */}
          <section className="rounded-3xl bg-zinc-900/70 border border-zinc-800 px-4 py-3">
            <div className="text-xs font-semibold tracking-wide text-zinc-200 mb-2">
              Extras
            </div>
            {extras.length === 0 ? (
              <p className="text-[11px] text-zinc-400">
                No extras added to this quote.
              </p>
            ) : (
              <div className="space-y-1.5 text-[11px]">
                {extras.map((ext) => (
                  <div
                    key={ext.id}
                    className="flex items-center justify-between"
                  >
                    <span className="text-zinc-300">
                      {ext.extra_code} (x{ext.quantity})
                    </span>
                    <span className="text-zinc-200">
                      {formatMoney(ext.total_price)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Notes */}
          <section className="rounded-3xl bg-zinc-900/70 border border-zinc-800 px-4 py-3">
            <div className="text-xs font-semibold tracking-wide text-zinc-200 mb-2">
              Internal notes
            </div>
            <p className="text-[11px] text-zinc-400">
              {quote.internal_notes?.trim()
                ? quote.internal_notes
                : "You can store internal notes about this quote here (special conditions, client promises, follow-up plan)."}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

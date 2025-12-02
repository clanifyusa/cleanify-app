'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

type ServiceType = 'Standard' | 'Deep Clean' | 'Move In/Out';
type Frequency = 'OneTime' | 'Weekly' | 'BiWeekly' | 'Monthly';
type ConditionLevel = 'Light' | 'Normal' | 'Heavy' | 'VeryHeavy';
type TimeWindow = 'Morning' | 'Midday' | 'Afternoon' | 'Evening';
type QuoteStatus = 'Draft' | 'Preliminary' | 'Sent' | 'Accepted' | 'Rejected';

interface QuoteFormState {
  clientName: string;
  propertyLabel: string;
  sqft: string;
  bedrooms: string;
  bathrooms: string;
  propertyType: 'House' | 'Apartment' | 'Condo' | '';
  serviceType: ServiceType;
  condition: ConditionLevel;
  frequency: Frequency;
}

interface QuoteResult {
  finalPrice: number;
  estimatedHours: number;
}

interface PriceBreakdown {
  baseCleaning: number;
  bathroomFee: number;
  rawBeforeDiscount: number;
  frequencyDiscountRate: number;
  frequencyDiscountAmount: number;
  finalPrice: number;
}

interface ScheduleOption {
  id: string;
  label: string;
  helper: string;
  dayOfWeek: string;
  timeWindow: TimeWindow;
  dateISO: string;
}

const defaultForm: QuoteFormState = {
  clientName: '',
  propertyLabel: '',
  sqft: '',
  bedrooms: '',
  bathrooms: '',
  propertyType: '',
  serviceType: 'Standard',
  condition: 'Normal',
  frequency: 'OneTime',
};

function computeBreakdown(
  form: QuoteFormState,
  backendPrice?: number,
): PriceBreakdown | null {
  const sqft = Number(form.sqft) || 0;
  const bathrooms = Number(form.bathrooms) || 0;

  if (!sqft && !bathrooms && backendPrice == null) {
    return null;
  }

  const BASE_RATE = 0.15;

  let serviceMultiplier = 1.0;
  if (form.serviceType === 'Deep Clean') serviceMultiplier = 1.5;
  if (form.serviceType === 'Move In/Out') serviceMultiplier = 2.0;

  const baseCleaning = sqft * BASE_RATE * serviceMultiplier;
  const bathroomFee = bathrooms * 25;
  const rawBeforeDiscount = baseCleaning + bathroomFee;

  let frequencyDiscountRate = 0;
  if (form.frequency === 'Weekly') frequencyDiscountRate = 0.2;
  if (form.frequency === 'BiWeekly') frequencyDiscountRate = 0.15;
  if (form.frequency === 'Monthly') frequencyDiscountRate = 0.05;

  const frequencyDiscountAmount = rawBeforeDiscount * frequencyDiscountRate;
  const finalPriceFromFormula = rawBeforeDiscount - frequencyDiscountAmount;

  const finalPrice =
    typeof backendPrice === 'number' && backendPrice > 0
      ? backendPrice
      : finalPriceFromFormula;

  return {
    baseCleaning,
    bathroomFee,
    rawBeforeDiscount,
    frequencyDiscountRate,
    frequencyDiscountAmount,
    finalPrice,
  };
}

function generateScheduleOptions(
  startDate: Date,
  frequency: Frequency,
  seed: number,
): ScheduleOption[] {
  const windows: TimeWindow[] = [
    'Morning',
    'Midday',
    'Afternoon',
    'Evening',
  ];
  const dayNames = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  const options: ScheduleOption[] = [];
  const stepDays =
    frequency === 'Weekly'
      ? 7
      : frequency === 'BiWeekly'
      ? 14
      : frequency === 'Monthly'
      ? 28
      : 7;

  for (let i = 0; i < 4; i++) {
    const index = seed * 4 + i;
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index * stepDays);
    const dow = dayNames[date.getDay()];
    const window = windows[(index + seed) % windows.length];

    options.push({
      id: `${date.toISOString()}-${window}`,
      label: `${dow} – ${window}`,
      helper: date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      dayOfWeek: dow,
      timeWindow: window,
      dateISO: date.toISOString().slice(0, 10),
    });
  }

  return options;
}

function inferSizeCategory(sqft: number): string {
  if (!sqft || Number.isNaN(sqft)) return 'Unknown';
  if (sqft <= 900) return 'Small';
  if (sqft <= 1800) return 'Medium';
  if (sqft <= 2600) return 'Large';
  return 'XL';
}

const ScheduleSuggestions: React.FC<{
  frequency: Frequency;
}> = ({ frequency }) => {
  const [page, setPage] = useState(0);

  if (!frequency || frequency === 'OneTime') {
    return null;
  }

  const startDate = new Date();
  const options = generateScheduleOptions(startDate, frequency, page);

  return (
    <div className="mt-5 rounded-2xl bg-slate-900/80 border border-emerald-500/40 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-emerald-300">
            Suggested recurring days & times
          </h3>
          <p className="text-xs text-slate-400">
            4 options at a time. Once backend routing is ready, this can use real routes.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
          Auto-suggest
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-left text-xs hover:bg-emerald-500/20 transition"
          >
            <div>
              <div className="font-semibold text-emerald-100">
                {opt.label}
              </div>
              <div className="text-[11px] text-emerald-200/80">
                Starting {opt.helper}
              </div>
            </div>
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
              Select
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setPage((p) => p + 1)}
        className="mt-3 w-full rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/80 transition"
      >
        Show 4 more options
      </button>
    </div>
  );
};

const OwnerNewQuotePage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const clientIdParam = searchParams.get('clientId');
  const propertyIdParam = searchParams.get('propertyId');
  const clientNameFromUrl = searchParams.get('clientName') || '';
  const propertyLabelFromUrl = searchParams.get('propertyLabel') || '';

  const parsedClientId = clientIdParam ? Number(clientIdParam) : NaN;
  const parsedPropertyId = propertyIdParam ? Number(propertyIdParam) : NaN;

  const linkedClientId = Number.isNaN(parsedClientId)
    ? null
    : parsedClientId;
  const linkedPropertyId = Number.isNaN(parsedPropertyId)
    ? null
    : parsedPropertyId;

  const [form, setForm] = useState<QuoteFormState>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QuoteResult | null>(null);
  const [breakdown, setBreakdown] = useState<PriceBreakdown | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedChannel, setCopiedChannel] = useState<
    'sms' | 'whatsapp' | 'email' | null
  >(null);

  const [quoteStatus, setQuoteStatus] =
    useState<QuoteStatus>('Preliminary');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Pre-fill client name / property label when coming from client detail
  useEffect(() => {
    if (!clientNameFromUrl && !propertyLabelFromUrl) return;
    setForm((prev) => ({
      ...prev,
      clientName: clientNameFromUrl || prev.clientName,
      propertyLabel: propertyLabelFromUrl || prev.propertyLabel,
    }));
  }, [clientNameFromUrl, propertyLabelFromUrl]);

  const handleChange = <K extends keyof QuoteFormState>(
    field: K,
    value: QuoteFormState[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const callPricingApi = async (): Promise<QuoteResult> => {
    const payload = {
      sqft: Number(form.sqft) || 0,
      bedrooms: Number(form.bedrooms) || 0,
      bathrooms: Number(form.bathrooms) || 0,
      type: form.serviceType,
      frequency: form.frequency,
    };

    const res = await fetch('/api/pricing/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error('Failed to calculate quote.');
    }

    const data = await res.json();
    return {
      finalPrice: Number(data.finalPrice ?? data.total ?? 0),
      estimatedHours: Number(data.estimatedHours ?? data.hours ?? 0),
    };
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setBreakdown(null);
    setSaveError(null);
    setSaveSuccess(false);

    if (!form.sqft && !form.bedrooms && !form.bathrooms) {
      setError('Please enter at least square footage or beds/baths.');
      return;
    }

    setLoading(true);
    try {
      const apiResult = await callPricingApi();
      const computedBreakdown = computeBreakdown(
        form,
        apiResult.finalPrice,
      );

      setResult(apiResult);
      setBreakdown(computedBreakdown);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number | null | undefined) => {
    if (value == null || Number.isNaN(value)) return '-';
    return value.toLocaleString(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    });
  };

  const buildMessageText = (
    channel: 'sms' | 'whatsapp' | 'email',
  ): string => {
    const price = breakdown?.finalPrice ?? result?.finalPrice ?? 0;
    const formattedPrice = formatCurrency(price);
    const name = form.clientName || 'there';
    const service = form.serviceType;
    const frequencyLabel =
      form.frequency === 'OneTime'
        ? 'one-time'
        : form.frequency === 'Weekly'
        ? 'weekly'
        : form.frequency === 'BiWeekly'
        ? 'every 2 weeks'
        : 'monthly';

    let intro: string;
    if (channel === 'email') {
      intro = `Hi ${name},\n\nHere is your cleaning quote:\n`;
    } else {
      intro = `Hi ${name}, this is Cleanify with your cleaning quote:\n`;
    }

    const lines: string[] = [];
    lines.push(intro);
    lines.push(`• Service: ${service} (${frequencyLabel})`);
    if (form.sqft) lines.push(`• Approx. size: ${form.sqft} sqft`);
    if (form.bedrooms || form.bathrooms) {
      lines.push(
        `• Bedrooms/Bathrooms: ${form.bedrooms || '?'}/${
          form.bathrooms || '?'
        }`,
      );
    }
    if (breakdown) {
      lines.push(
        `• Base cleaning: ${formatCurrency(
          breakdown.baseCleaning,
        )} + bathrooms: ${formatCurrency(breakdown.bathroomFee)}`,
      );
      if (breakdown.frequencyDiscountRate > 0) {
        lines.push(
          `• Frequency discount: -${formatCurrency(
            breakdown.frequencyDiscountAmount,
          )} (${(breakdown.frequencyDiscountRate * 100).toFixed(
            0,
          )}% off)`,
        );
      }
    }
    lines.push(`\nTotal: ${formattedPrice}`);

    if (channel === 'email') {
      lines.push(
        '\nIf you like this plan, just reply to this email and we will schedule your first cleaning.',
      );
    } else {
      lines.push(
        '\nIf this works for you, just reply YES and I will schedule your first cleaning.',
      );
    }

    return lines.join('\n');
  };

  const handleCopyMessage = async (
    channel: 'sms' | 'whatsapp' | 'email',
  ) => {
    const text = buildMessageText(channel);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopiedChannel(channel);
        setTimeout(() => setCopiedChannel(null), 2000);
      } else {
        if (typeof window !== 'undefined') {
          window.prompt('Copy this message:', text);
        }
      }
    } catch (err) {
      console.error(err);
      if (typeof window !== 'undefined') {
        window.prompt('Copy this message:', text);
      }
    }
  };

  const handleSaveQuote = async () => {
    setSaveError(null);
    setSaveSuccess(false);

    if (!result || !breakdown) {
      setSaveError('Calculate the quote before saving.');
      return;
    }

    const sqftNum = Number(form.sqft) || 0;
    const bedroomsNum = Number(form.bedrooms) || 0;
    const bathroomsNum = Number(form.bathrooms) || 0;

    const payload = {
      clientId: linkedClientId,
      propertyId: linkedPropertyId,
      leadId: null,

      clientName: form.clientName || null,
      propertyLabel: form.propertyLabel || null,

      serviceType: form.serviceType,
      conditionLevel: form.condition,
      frequency: form.frequency,

      structureSnapshot: {
        bedrooms: bedroomsNum || null,
        bathrooms: bathroomsNum || null,
        sizeCategory: inferSizeCategory(sqftNum),
      },
      extrasSnapshot: [] as any[],

      subtotalCents: Math.round(
        (breakdown.baseCleaning + breakdown.bathroomFee) * 100,
      ),
      discountCents: Math.round(
        breakdown.frequencyDiscountAmount * 100,
      ),
      taxCents: 0,
      totalCents: Math.round(breakdown.finalPrice * 100),

      quoteStatus,
      validUntil: null,
      notes: quoteNotes || null,
    };

    setSaveLoading(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          data?.error || 'Failed to save quote in app.',
        );
      }

      await res.json();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      setSaveError(err.message || 'Failed to save quote in app.');
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 text-slate-50 px-4 py-6">
      <div className="w-full max-w-md rounded-[32px] border border-slate-800 bg-slate-950/85 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
        {/* phone bezel */}
        <div className="flex justify-center pt-3">
          <div className="h-1 w-24 rounded-full bg-slate-700" />
        </div>

        <div className="px-5 pb-6 pt-3 max-h-[640px] overflow-y-auto">
          <header className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-base font-semibold text-slate-50">
                On-site Quote
              </h1>
              <p className="text-[11px] text-slate-400">
                Build price, send via text/WhatsApp/email, then pick days.
              </p>
              {clientNameFromUrl && (
                <p className="mt-0.5 text-[10px] text-emerald-300">
                  Linked to: {clientNameFromUrl}
                  {propertyLabelFromUrl
                    ? ` – ${propertyLabelFromUrl}`
                    : ''}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1.5 text-[11px] text-slate-200 hover:bg-slate-900/80 transition"
            >
              Back
            </button>
          </header>

          <form onSubmit={handleCalculate} className="space-y-4">
            {error && (
              <div className="rounded-2xl border border-red-500/60 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
                {error}
              </div>
            )}

            {/* client / property */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
              <h2 className="mb-2 text-[12px] font-semibold text-slate-100">
                Client & property
              </h2>
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] text-slate-400">
                    Client name
                  </label>
                  <input
                    type="text"
                    value={form.clientName}
                    onChange={(e) =>
                      handleChange('clientName', e.target.value)
                    }
                    placeholder="Client name (optional)"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">
                    Property label / note
                  </label>
                  <input
                    type="text"
                    value={form.propertyLabel}
                    onChange={(e) =>
                      handleChange('propertyLabel', e.target.value)
                    }
                    placeholder="Main home / Airbnb #1 (optional)"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
              </div>
            </section>

            {/* structure */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
              <h2 className="mb-2 text-[12px] font-semibold text-slate-100">
                Home structure
              </h2>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-3">
                  <label className="text-[11px] text-slate-400">
                    Approx. sqft
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.sqft}
                    onChange={(e) =>
                      handleChange('sqft', e.target.value)
                    }
                    placeholder="e.g. 1800"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.bedrooms}
                    onChange={(e) =>
                      handleChange('bedrooms', e.target.value)
                    }
                    placeholder="3"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">
                    Bathrooms
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.bathrooms}
                    onChange={(e) =>
                      handleChange('bathrooms', e.target.value)
                    }
                    placeholder="2"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">
                    Property type
                  </label>
                  <select
                    value={form.propertyType}
                    onChange={(e) =>
                      handleChange(
                        'propertyType',
                        e.target.value as QuoteFormState['propertyType'],
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-2 py-2 text-[12px] text-slate-50 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  >
                    <option value="">Select...</option>
                    <option value="House">House</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Condo">Condo</option>
                  </select>
                </div>
              </div>
            </section>

            {/* service & condition */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
              <h2 className="mb-2 text-[12px] font-semibold text-slate-100">
                Service & condition
              </h2>
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] text-slate-400">
                    Service type
                  </label>
                  <div className="mt-1 grid grid-cols-3 gap-1.5">
                    {(
                      ['Standard', 'Deep Clean', 'Move In/Out'] as ServiceType[]
                    ).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() =>
                          handleChange('serviceType', type)
                        }
                        className={`rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                          form.serviceType === type
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                            : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400">
                    Condition
                  </label>
                  <div className="mt-1 grid grid-cols-4 gap-1">
                    {(
                      ['Light', 'Normal', 'Heavy', 'VeryHeavy'] as ConditionLevel[]
                    ).map((cond) => (
                      <button
                        key={cond}
                        type="button"
                        onClick={() =>
                          handleChange('condition', cond)
                        }
                        className={`rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                          form.condition === cond
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                            : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {cond === 'VeryHeavy' ? 'Very heavy' : cond}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Condition is sent to backend (or can be used
                    later) to adjust time and price.
                  </p>
                </div>
              </div>
            </section>

            {/* frequency */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
              <h2 className="mb-2 text-[12px] font-semibold text-slate-100">
                Frequency
              </h2>
              <div className="grid grid-cols-4 gap-1">
                {(
                  ['OneTime', 'Weekly', 'BiWeekly', 'Monthly'] as Frequency[]
                ).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => handleChange('frequency', freq)}
                    className={`rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                      form.frequency === freq
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {freq === 'OneTime'
                      ? 'One-time'
                      : freq === 'BiWeekly'
                      ? 'Every 2 weeks'
                      : freq}
                  </button>
                ))}
              </div>
            </section>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-2xl bg-emerald-500 px-4 py-3 text-[13px] font-semibold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Calculating...' : 'Calculate quote'}
            </button>
          </form>

          {/* quote result */}
          {result && breakdown && (
            <section className="mt-5 rounded-2xl border border-emerald-500/60 bg-emerald-500/10 p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h2 className="text-sm font-semibold text-emerald-100">
                    Quote result
                  </h2>
                  <p className="text-[11px] text-emerald-200/80">
                    Show this to the client while you are in the home.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-emerald-200/90">
                    Estimated hours
                  </div>
                  <div className="text-sm font-semibold text-emerald-50">
                    {result.estimatedHours.toFixed(1)} h
                  </div>
                </div>
              </div>

              <div className="flex items-baseline justify-between mt-2">
                <div>
                  <div className="text-[11px] text-emerald-200/90">
                    Total
                  </div>
                  <div className="text-xl font-bold text-emerald-50">
                    {formatCurrency(breakdown.finalPrice)}
                  </div>
                </div>
                <div className="text-right text-[11px] text-emerald-200/80">
                  <div>{form.serviceType}</div>
                  <div>
                    {form.frequency === 'OneTime'
                      ? 'One-time'
                      : form.frequency === 'BiWeekly'
                      ? 'Every 2 weeks'
                      : form.frequency}
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-slate-950/60 border border-emerald-500/40 px-3 py-2 text-[11px] text-emerald-100">
                <div className="flex justify-between">
                  <span>Base cleaning</span>
                  <span>
                    {formatCurrency(breakdown.baseCleaning)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Bathrooms fee</span>
                  <span>
                    {formatCurrency(breakdown.bathroomFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>
                    {formatCurrency(breakdown.rawBeforeDiscount)}
                  </span>
                </div>
                {breakdown.frequencyDiscountRate > 0 && (
                  <div className="flex justify-between text-emerald-300 mt-1">
                    <span>
                      Frequency discount (
                      {(breakdown.frequencyDiscountRate * 100).toFixed(
                        0,
                      )}
                      %)
                    </span>
                    <span>
                      -
                      {formatCurrency(
                        breakdown.frequencyDiscountAmount,
                      )}
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* messaging buttons */}
          {result && (
            <section className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <h2 className="mb-2 text-[12px] font-semibold text-slate-100">
                Send quote to client
              </h2>
              <p className="text-[11px] text-slate-400 mb-3">
                The text is generated automatically. You just paste it in
                your SMS, WhatsApp or email.
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyMessage('sms')}
                  className="rounded-xl border border-slate-700 bg-slate-950/70 px-2 py-2 text-[11px] text-slate-100 hover:bg-slate-900/80 transition"
                >
                  {copiedChannel === 'sms'
                    ? 'Copied!'
                    : 'Copy for Text'}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyMessage('whatsapp')}
                  className="rounded-xl border border-slate-700 bg-slate-950/70 px-2 py-2 text-[11px] text-slate-100 hover:bg-slate-900/80 transition"
                >
                  {copiedChannel === 'whatsapp'
                    ? 'Copied!'
                    : 'Copy for WhatsApp'}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyMessage('email')}
                  className="rounded-xl border border-slate-700 bg-slate-950/70 px-2 py-2 text-[11px] text-slate-100 hover:bg-slate-900/80 transition"
                >
                  {copiedChannel === 'email'
                    ? 'Copied!'
                    : 'Copy for Email'}
                </button>
              </div>
            </section>
          )}

          {/* schedule suggestions */}
          {result && (
            <ScheduleSuggestions frequency={form.frequency} />
          )}

          {/* save quote in app */}
          {result && breakdown && (
            <section className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <h2 className="mb-2 text-[12px] font-semibold text-slate-100">
                Save quote in Cleanify
              </h2>
              <p className="text-[11px] text-slate-400 mb-2">
                This stores the quote locally inside the app so you can
                see it later (for now it uses in-memory storage while we
                wire the real database).
              </p>

              {saveError && (
                <div className="mb-2 rounded-xl border border-red-500/60 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
                  {saveError}
                </div>
              )}
              {saveSuccess && (
                <div className="mb-2 rounded-xl border border-emerald-500/70 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                  Quote saved in app.
                </div>
              )}

              <div className="mb-3 grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-slate-400">
                    Status
                  </label>
                  <select
                    value={quoteStatus}
                    onChange={(e) =>
                      setQuoteStatus(
                        e.target.value as QuoteStatus,
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-2 py-2 text-[12px] text-slate-50 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Preliminary">Preliminary</option>
                    <option value="Sent">Sent</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400">
                  Internal notes (owner only)
                </label>
                <textarea
                  value={quoteNotes}
                  onChange={(e) =>
                    setQuoteNotes(e.target.value)
                  }
                  rows={3}
                  placeholder="Example: Client prefers Fridays, has 2 dogs, wants to start next week."
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-[12px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveQuote}
                disabled={saveLoading}
                className="mt-3 w-full rounded-2xl bg-emerald-500 px-4 py-2.5 text-[13px] font-semibold text-slate-950 shadow-md shadow-emerald-500/30 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {saveLoading ? 'Saving...' : 'Save quote'}
              </button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerNewQuotePage;

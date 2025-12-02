'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

type ContactChannel = 'TextMessage' | 'WhatsApp' | 'Email';

type CleaningFrequency = 'Weekly' | 'BiWeekly' | 'Monthly';

type TimeWindow = 'Morning' | 'Midday' | 'Afternoon' | 'Evening';

type InitialAppointmentType = 'none' | 'quoteVisit' | 'cleaningJob';

interface ScheduleOption {
  id: string;
  label: string;
  helper: string;
  dayOfWeek: string;
  timeWindow: TimeWindow;
  dateISO: string;
}

interface NewClientFormState {
  // client
  fullName: string;
  primaryPhone: string;
  email: string;
  preferredContactChannel: ContactChannel;
  // property
  street: string;
  city: string;
  state: string;
  zipCode: string;
  propertyType: 'House' | 'Apartment' | 'Condo' | '';
  bedrooms: string;
  bathrooms: string;
  notes: string;
  // legacy client
  isLegacyClient: boolean;
  legacyPrice: string;
  legacyServiceType: string;
  legacyFrequency: CleaningFrequency | '';
  legacyDayOfWeek: string;
  legacyTimeWindow: TimeWindow | '';
  legacyPaymentNotes: string;
  // first appointment
  initialAppointmentType: InitialAppointmentType;
  initialDate: string;
  initialScheduleBlock: string;
}

function createEmptyFormState(): NewClientFormState {
  return {
    fullName: '',
    primaryPhone: '',
    email: '',
    preferredContactChannel: 'TextMessage',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    propertyType: '',
    bedrooms: '',
    bathrooms: '',
    notes: '',
    isLegacyClient: false,
    legacyPrice: '',
    legacyServiceType: '',
    legacyFrequency: '',
    legacyDayOfWeek: '',
    legacyTimeWindow: '',
    legacyPaymentNotes: '',
    initialAppointmentType: 'none',
    initialDate: '',
    initialScheduleBlock: '',
  };
}

function generateScheduleOptions(
  startDate: Date,
  frequency: CleaningFrequency | '',
  seed: number
): ScheduleOption[] {
  const windows: TimeWindow[] = ['Morning', 'Midday', 'Afternoon', 'Evening'];
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const options: ScheduleOption[] = [];
  const stepDays = frequency === 'Weekly' ? 7 : frequency === 'BiWeekly' ? 14 : 7;

  for (let i = 0; i < 4; i++) {
    const index = seed * 4 + i;
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index * (frequency ? stepDays : 3));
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

const ScheduleSuggestions: React.FC<{
  frequency: CleaningFrequency | '';
}> = ({ frequency }) => {
  const [page, setPage] = useState(0);
  const startDate = new Date();
  const options = generateScheduleOptions(startDate, frequency, page);

  if (!frequency) {
    return null;
  }

  return (
    <div className="mt-6 rounded-2xl bg-slate-900/70 border border-emerald-500/40 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-emerald-300">
            Suggested days & times
          </h3>
          <p className="text-xs text-slate-400">
            4 options at a time. Backend can later plug in real routing logic.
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
              <div className="font-semibold text-emerald-100">{opt.label}</div>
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

const LegacyToggle: React.FC<{
  checked: boolean;
  onChange: (value: boolean) => void;
}> = ({ checked, onChange }) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center rounded-full border px-1 py-1 transition ${
        checked
          ? 'border-emerald-400 bg-emerald-500/20'
          : 'border-slate-600 bg-slate-900/80'
      }`}
    >
      <span
        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold transition ${
          checked ? 'translate-x-6 bg-emerald-500 text-slate-950' : 'bg-slate-600 text-slate-100'
        }`}
      >
        {checked ? 'ON' : 'OFF'}
      </span>
      <span className="ml-2 pr-2 text-[11px] font-medium text-slate-200">
        Legacy client
      </span>
    </button>
  );
};

const InitialAppointmentSelector: React.FC<{
  value: InitialAppointmentType;
  onChange: (value: InitialAppointmentType) => void;
}> = ({ value, onChange }) => {
  const options: { value: InitialAppointmentType; title: string; description: string }[] = [
    {
      value: 'none',
      title: 'Do not schedule now',
      description: 'Just create the client and property. I will schedule later.',
    },
    {
      value: 'quoteVisit',
      title: 'Schedule Quote Visit (30 min)',
      description: 'Short 30-minute visit to see the home and confirm pricing.',
    },
    {
      value: 'cleaningJob',
      title: 'Schedule first cleaning job',
      description: 'Create the first full cleaning job right after this form.',
    },
  ];

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-slate-100 mb-2">
        First appointment with this client
      </h3>
      <div className="space-y-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`w-full rounded-2xl border px-3 py-2.5 text-left text-xs transition ${
              value === opt.value
                ? 'border-emerald-400 bg-emerald-500/15'
                : 'border-slate-700 bg-slate-900/80 hover:border-slate-500'
            }`}
          >
            <div className="font-semibold text-slate-50 text-[13px]">
              {opt.title}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">{opt.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

const NewClientPage: React.FC = () => {
  const router = useRouter();
  const [form, setForm] = useState<NewClientFormState>(createEmptyFormState());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleChange = (
    field: keyof NewClientFormState,
    value: string | boolean | InitialAppointmentType | CleaningFrequency | TimeWindow | ''
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value as any,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!form.fullName.trim() || !form.primaryPhone.trim()) {
      setErrorMessage('Name and primary phone are required.');
      return;
    }

    if (!form.street.trim() || !form.city.trim() || !form.state.trim()) {
      setErrorMessage('Street, city, and state are required.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1) Create client
      const clientRes = await fetch('/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          isBusiness: false,
          businessName: null,
          primaryPhone: form.primaryPhone.trim(),
          secondaryPhone: null,
          email: form.email.trim() || null,
          preferredContactChannel: form.preferredContactChannel,
          billingNotes: form.isLegacyClient
            ? `LEGACY PLAN: ${form.legacyPrice || 'N/A'} | ${form.legacyServiceType || 'Service'} | ${
                form.legacyFrequency || 'Frequency'
              } | ${form.legacyDayOfWeek || 'Day'} ${form.legacyTimeWindow || 'Time'} | ${
                form.legacyPaymentNotes || ''
              }`
            : form.legacyPaymentNotes || null,
        }),
      });

      if (!clientRes.ok) {
        throw new Error('Failed to create client');
      }

      const clientData = await clientRes.json();

      const clientId = clientData.id ?? clientData.clientId;
      if (!clientId) {
        throw new Error('Invalid client response from API');
      }

      // 2) Create property
      const propertyRes = await fetch(`/api/clients/${clientId}/properties`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          label: 'Home',
          propertyType: form.propertyType || 'House',
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          zipCode: form.zipCode.trim() || null,
          country: 'USA',
          bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
          bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
          notes: form.notes || null,
        }),
      });

      if (!propertyRes.ok) {
        throw new Error('Failed to create property');
      }

      const propertyData = await propertyRes.json();
      const propertyId = propertyData.id ?? propertyData.propertyId;

      // 3) Optionally create first appointment (Quote Visit or Cleaning Job)
      if (form.initialAppointmentType !== 'none' && propertyId && clientId) {
        const todayISO = new Date().toISOString().slice(0, 10);

        const scheduledDate = form.initialDate || todayISO;
        const scheduleBlock = form.initialScheduleBlock
          ? Number(form.initialScheduleBlock)
          : 2; // Midday as default

        const extrasSnapshot =
          form.initialAppointmentType === 'quoteVisit'
            ? [
                {
                  code: 'quoteVisit',
                  label: 'Quote Visit (30 min)',
                  kind: 'meta',
                },
              ]
            : [];

        await fetch('/api/jobs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            clientId,
            propertyId,
            quoteId: null,
            teamId: null,
            assignedUserId: null,
            scheduledDate,
            scheduleBlock,
            slotUsageUnits: form.initialAppointmentType === 'quoteVisit' ? 1 : 2,
            expectedDurationMinutes:
              form.initialAppointmentType === 'quoteVisit' ? 30 : null,
            priceCents: null,
            tipExpectedCents: null,
            currencyCode: 'USD',
            extrasSnapshot,
            importantNotesForTeam:
              form.initialAppointmentType === 'quoteVisit'
                ? 'QUOTE VISIT – short 30-minute estimate visit, not a full cleaning.'
                : null,
          }),
        });
      }

      setSuccessMessage('Client created successfully.');
      setForm(createEmptyFormState());

      // Optional: redirect back to clients list
      setTimeout(() => {
        router.push('/owner/clients');
      }, 800);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 text-slate-50 px-4 py-6">
      <div className="w-full max-w-md rounded-[32px] border border-slate-800 bg-slate-950/80 shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
        {/* Phone top bezel */}
        <div className="flex justify-center pt-3">
          <div className="h-1 w-24 rounded-full bg-slate-700" />
        </div>

        <div className="px-5 pb-6 pt-3">
          <header className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-base font-semibold text-slate-50">
                New Client
              </h1>
              <p className="text-[11px] text-slate-400">
                Quick add with legacy toggle and first appointment.
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold text-emerald-300">
              Cleanify 2027
            </span>
          </header>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error / success */}
            {errorMessage && (
              <div className="rounded-2xl border border-red-500/60 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
                {errorMessage}
              </div>
            )}
            {successMessage && (
              <div className="rounded-2xl border border-emerald-500/60 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                {successMessage}
              </div>
            )}

            {/* Client info */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[12px] font-semibold text-slate-100">
                  Client info
                </h2>
                <LegacyToggle
                  checked={form.isLegacyClient}
                  onChange={(value) => handleChange('isLegacyClient', value)}
                />
              </div>

              <div className="space-y-2">
                <div>
                  <label className="text-[11px] text-slate-400">Full name</label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    placeholder="Maria Silva"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-400">
                      Primary phone
                    </label>
                    <input
                      type="tel"
                      value={form.primaryPhone}
                      onChange={(e) => handleChange('primaryPhone', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                      placeholder="+1 ..."
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                      placeholder="client@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400">
                    Preferred channel
                  </label>
                  <div className="mt-1 grid grid-cols-3 gap-1.5">
                    {(['TextMessage', 'WhatsApp', 'Email'] as ContactChannel[]).map(
                      (channel) => (
                        <button
                          key={channel}
                          type="button"
                          onClick={() =>
                            handleChange('preferredContactChannel', channel)
                          }
                          className={`rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                            form.preferredContactChannel === channel
                              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                              : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {channel === 'TextMessage'
                            ? 'Text'
                            : channel === 'WhatsApp'
                            ? 'WhatsApp'
                            : 'Email'}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Property info */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
              <h2 className="mb-2 text-[12px] font-semibold text-slate-100">
                Property
              </h2>
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] text-slate-400">Street</label>
                  <input
                    type="text"
                    value={form.street}
                    onChange={(e) => handleChange('street', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    placeholder="123 Main St"
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-400">City</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => handleChange('city', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                      placeholder="Atlanta"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">State</label>
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) => handleChange('state', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                      placeholder="GA"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">ZIP</label>
                    <input
                      type="text"
                      value={form.zipCode}
                      onChange={(e) => handleChange('zipCode', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                      placeholder="30301"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400">
                    Property type
                  </label>
                  <div className="mt-1 grid grid-cols-3 gap-1.5">
                    {(['House', 'Apartment', 'Condo'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleChange('propertyType', type)}
                        className={`rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                          form.propertyType === type
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                            : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-400">
                      Bedrooms (optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.bedrooms}
                      onChange={(e) => handleChange('bedrooms', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                      placeholder="3"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">
                      Bathrooms (optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.bathrooms}
                      onChange={(e) =>
                        handleChange('bathrooms', e.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                      placeholder="2"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400">
                    Notes (pets, gate, alarms...)
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[12px] text-slate-50 placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    rows={2}
                    placeholder="2 dogs, gate code 1234..."
                  />
                </div>
              </div>
            </section>

            {/* Legacy client extra fields */}
            {form.isLegacyClient && (
              <section className="rounded-2xl border border-amber-500/60 bg-amber-500/10 p-3">
                <div className="mb-1 flex items-center justify-between">
                  <h2 className="text-[12px] font-semibold text-amber-100">
                    Legacy client details
                  </h2>
                  <span className="rounded-full bg-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-amber-950">
                    No new quote
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-amber-100">
                      Current price
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.legacyPrice}
                      onChange={(e) =>
                        handleChange('legacyPrice', e.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-amber-400/70 bg-amber-950/40 px-3 py-2 text-[13px] text-amber-50 placeholder-amber-200/70 focus:border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-300"
                      placeholder="150"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-amber-100">
                      Service type
                    </label>
                    <input
                      type="text"
                      value={form.legacyServiceType}
                      onChange={(e) =>
                        handleChange('legacyServiceType', e.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-amber-400/70 bg-amber-950/40 px-3 py-2 text-[13px] text-amber-50 placeholder-amber-200/70 focus:border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-300"
                      placeholder="Standard / Deep / Airbnb..."
                    />
                  </div>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-amber-100">
                      Frequency
                    </label>
                    <select
                      value={form.legacyFrequency}
                      onChange={(e) =>
                        handleChange(
                          'legacyFrequency',
                          e.target.value as CleaningFrequency | ''
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-amber-400/70 bg-amber-950/40 px-3 py-2 text-[12px] text-amber-50 focus:border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-300"
                    >
                      <option value="">Select...</option>
                      <option value="Weekly">Weekly</option>
                      <option value="BiWeekly">Bi-Weekly</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-amber-100">
                      Day of week
                    </label>
                    <input
                      type="text"
                      value={form.legacyDayOfWeek}
                      onChange={(e) =>
                        handleChange('legacyDayOfWeek', e.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-amber-400/70 bg-amber-950/40 px-3 py-2 text-[13px] text-amber-50 placeholder-amber-200/70 focus:border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-300"
                      placeholder="Tuesday"
                    />
                  </div>
                </div>

                <div className="mt-2">
                  <label className="text-[11px] text-amber-100">
                    Time window
                  </label>
                  <div className="mt-1 grid grid-cols-4 gap-1">
                    {(['Morning', 'Midday', 'Afternoon', 'Evening'] as TimeWindow[]).map(
                      (tw) => (
                        <button
                          key={tw}
                          type="button"
                          onClick={() => handleChange('legacyTimeWindow', tw)}
                          className={`rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                            form.legacyTimeWindow === tw
                              ? 'border-amber-300 bg-amber-400/30 text-amber-950'
                              : 'border-amber-500/70 bg-amber-950/40 text-amber-100 hover:border-amber-300'
                          }`}
                        >
                          {tw}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="mt-2">
                  <label className="text-[11px] text-amber-100">
                    Payment notes
                  </label>
                  <textarea
                    value={form.legacyPaymentNotes}
                    onChange={(e) =>
                      handleChange('legacyPaymentNotes', e.target.value)
                    }
                    className="mt-1 w-full rounded-xl border border-amber-400/70 bg-amber-950/40 px-3 py-2 text-[12px] text-amber-50 placeholder-amber-200/70 focus:border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-300"
                    rows={2}
                    placeholder="Pays cash / Zelle after each visit..."
                  />
                </div>

                {/* Schedule suggestions for legacy clients */}
                <ScheduleSuggestions frequency={form.legacyFrequency} />
              </section>
            )}

            {/* First appointment selector */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
              <InitialAppointmentSelector
                value={form.initialAppointmentType}
                onChange={(value) => handleChange('initialAppointmentType', value)}
              />

              {form.initialAppointmentType !== 'none' && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-400">
                      Date (optional)
                    </label>
                    <input
                      type="date"
                      value={form.initialDate}
                      onChange={(e) =>
                        handleChange('initialDate', e.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">
                      Block (1–4)
                    </label>
                    <select
                      value={form.initialScheduleBlock}
                      onChange={(e) =>
                        handleChange('initialScheduleBlock', e.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[13px] text-slate-50 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    >
                      <option value="">Auto (midday)</option>
                      <option value="1">Block 1 – Morning</option>
                      <option value="2">Block 2 – Midday</option>
                      <option value="3">Block 3 – Afternoon</option>
                      <option value="4">Block 4 – Evening</option>
                    </select>
                  </div>
                </div>
              )}
            </section>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-1 flex w-full items-center justify-center rounded-2xl bg-emerald-500 px-4 py-3 text-[13px] font-semibold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : 'Save client'}
            </button>

            <button
              type="button"
              onClick={() => router.push('/owner/clients')}
              className="mt-1 w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-[12px] font-medium text-slate-300 hover:bg-slate-900/80 transition"
            >
              Back to clients list
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewClientPage;

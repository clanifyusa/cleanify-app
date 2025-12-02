'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface AccessInfo {
  street?: string;
  city?: string;
  state?: string;
  gateCode?: string;
  buildingEntryCode?: string;
  alarmCode?: string;
  lockboxCode?: string;
  parkingInstructions?: string;
  safetyNotes?: string;
}

interface PetsInfo {
  hasPets: boolean;
  petDescription?: string | null;
}

interface ExtraItem {
  code: string;
  label: string;
}

interface JobPhoto {
  id: number;
  url: string;
  caption?: string | null;
  photoType?: string | null;
}

interface JobDetail {
  id: number;
  clientName: string;
  serviceTypeLabel: string;
  jobStatus: string;
  scheduledDate: string;
  blockLabel: string;
  expectedDurationMinutes: number | null;
  isQuoteVisit: boolean;
  addressFull: string;
  city?: string;
  state?: string;
  access: AccessInfo;
  pets: PetsInfo;
  safetyNotes?: string | null;
  extras: ExtraItem[];
  importantNotesForTeam?: string | null;
  cleanerNotes?: string | null;
  photos?: JobPhoto[];
  mapsUrl?: string | null;
}

type ActionState = 'idle' | 'start' | 'finish' | 'notes';

const JobDetailPage: React.FC = () => {
  const params = useParams<{ jobId: string }>();
  const router = useRouter();
  const jobIdParam = params?.jobId;
  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionState, setActionState] = useState<ActionState>('idle');

  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');

  useEffect(() => {
    if (!jobIdParam) return;

    const loadJob = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/jobs/${jobIdParam}`);
        if (!res.ok) {
          throw new Error('Failed to load job detail');
        }
        const data = await res.json();

        const accessSnapshot = data.accessInfoSnapshot || data.access || {};
        const extrasSnapshot = data.extrasSnapshot || data.extras || [];
        const petsSnapshot = data.petsSnapshot || data.pets || {};
        const photos: JobPhoto[] = (data.photos || []).map((p: any) => ({
          id: p.id,
          url: p.url,
          caption: p.caption ?? null,
          photoType: p.photoType ?? null,
        }));

        const parts: string[] = [];
        if (accessSnapshot.street) parts.push(accessSnapshot.street);
        if (accessSnapshot.city && accessSnapshot.state) {
          parts.push(`${accessSnapshot.city}, ${accessSnapshot.state}`);
        }

        const addressFull =
          data.addressFull ||
          parts.join(', ') ||
          data.city && data.state
            ? `${data.city}, ${data.state}`
            : 'Address not set';

        const importantNotes: string =
          data.importantNotesForTeam || data.importantNotes || '';

        const expectedDuration: number | null =
          typeof data.expectedDurationMinutes === 'number'
            ? data.expectedDurationMinutes
            : null;

        const isQuoteVisit =
          typeof data.isQuoteVisit === 'boolean'
            ? data.isQuoteVisit
            : /quote\s*visit/i.test(
                `${importantNotes} ${data.serviceTypeLabel || ''}`,
              ) ||
              (expectedDuration !== null && expectedDuration <= 45);

        const normalized: JobDetail = {
          id: data.id,
          clientName:
            data.clientName ||
            data.client?.fullName ||
            data.clientContactSnapshot?.fullName ||
            'Client',
          serviceTypeLabel: data.serviceTypeLabel || data.serviceType || 'Standard',
          jobStatus: data.jobStatus || data.status || 'Scheduled',
          scheduledDate: data.scheduledDate,
          blockLabel: data.blockLabel || data.scheduleBlockLabel || '',
          expectedDurationMinutes: expectedDuration,
          isQuoteVisit,
          addressFull,
          city: data.city || accessSnapshot.city,
          state: data.state || accessSnapshot.state,
          access: {
            street: accessSnapshot.street,
            city: accessSnapshot.city,
            state: accessSnapshot.state,
            gateCode: accessSnapshot.gateCode,
            buildingEntryCode: accessSnapshot.buildingEntryCode,
            alarmCode: accessSnapshot.alarmCode,
            lockboxCode: accessSnapshot.lockboxCode,
            parkingInstructions: accessSnapshot.parkingInstructions,
            safetyNotes: accessSnapshot.safetyNotes,
          },
          pets: {
            hasPets: Boolean(
              petsSnapshot.hasPets ??
                data.hasPets ??
                data.property?.hasPets ??
                false,
            ),
            petDescription:
              petsSnapshot.petDescription ||
              petsSnapshot.notes ||
              data.petNotes ||
              null,
          },
          safetyNotes:
            data.safetyNotes ||
            accessSnapshot.safetyNotes ||
            data.accessNotes ||
            null,
          extras: (extrasSnapshot || []).map((ex: any) => ({
            code: ex.code,
            label: ex.label || ex.name || ex.code || 'Extra',
          })),
          importantNotesForTeam: importantNotes || null,
          cleanerNotes: data.cleanerNotes || null,
          photos,
          mapsUrl: data.mapsUrl || null,
        };

        setJob(normalized);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [jobIdParam]);

  const handleOpenMaps = () => {
    if (!job) return;

    const url =
      job.mapsUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        job.addressFull,
      )}`;

    if (typeof window !== 'undefined') {
      window.open(url, '_blank');
    }
  };

  const handleStartJob = async () => {
    if (!job) return;

    setActionState('start');
    try {
      const res = await fetch(`/api/jobs/${job.id}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        throw new Error('Failed to start job');
      }
      const updated = await res.json();
      setJob(prev =>
        prev
          ? {
              ...prev,
              jobStatus: updated.jobStatus || 'InProgress',
            }
          : prev,
      );
    } catch (err) {
      console.error(err);
      if (typeof window !== 'undefined') {
        alert('Could not start job. Please try again.');
      }
    } finally {
      setActionState('idle');
    }
  };

  const handleFinishJob = async () => {
    if (!job) return;

    if (
      typeof window !== 'undefined' &&
      !window.confirm('Are you sure you are done with this job?')
    ) {
      return;
    }

    setActionState('finish');
    try {
      const res = await fetch(`/api/jobs/${job.id}/finish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cleanerNotes: job.cleanerNotes || notesDraft || undefined,
        }),
      });
      if (!res.ok) {
        throw new Error('Failed to finish job');
      }
      const updated = await res.json();
      setJob(prev =>
        prev
          ? {
              ...prev,
              jobStatus: updated.jobStatus || 'Completed',
              cleanerNotes: updated.cleanerNotes ?? prev.cleanerNotes,
            }
          : prev,
      );
    } catch (err) {
      console.error(err);
      if (typeof window !== 'undefined') {
        alert('Could not finish job. Please try again.');
      }
    } finally {
      setActionState('idle');
    }
  };

  const openNotesModal = () => {
    if (!job) return;
    setNotesDraft(job.cleanerNotes || '');
    setIsNotesModalOpen(true);
  };

  const handleSaveNotes = async () => {
    if (!job) return;

    setActionState('notes');
    try {
      const res = await fetch(`/api/jobs/${job.id}/notes`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cleanerNotes: notesDraft }),
      });
      if (!res.ok) {
        throw new Error('Failed to save notes');
      }

      setJob(prev =>
        prev
          ? {
              ...prev,
              cleanerNotes: notesDraft,
            }
          : prev,
      );
      setIsNotesModalOpen(false);
    } catch (err) {
      console.error(err);
      if (typeof window !== 'undefined') {
        alert('Could not save notes. Please try again.');
      }
    } finally {
      setActionState('idle');
    }
  };

  const handleAddPhotos = () => {
    // Placeholder for future: open OS photo picker / camera.
    if (typeof window !== 'undefined') {
      alert('Photo upload will be available in a future version.');
    }
  };

  const formatDate = (value?: string) => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  let primaryCtaLabel: string | null = null;
  let primaryCtaAction: (() => void) | null = null;

  if (job) {
    if (job.jobStatus === 'Scheduled' || job.jobStatus === 'PendingConfirmation') {
      primaryCtaLabel = 'Start job';
      primaryCtaAction = handleStartJob;
    } else if (job.jobStatus === 'InProgress') {
      primaryCtaLabel = 'Finish job';
      primaryCtaAction = handleFinishJob;
    } else {
      primaryCtaLabel = null;
      primaryCtaAction = null;
    }
  }

  const durationLabel =
    job && job.expectedDurationMinutes !== null
      ? `${job.expectedDurationMinutes} min`
      : job && job.isQuoteVisit
      ? '30 min (est.)'
      : '';

  const headerGradient = job?.isQuoteVisit
    ? 'from-amber-500/20 via-amber-500/10 to-slate-950'
    : 'from-emerald-500/20 via-emerald-500/10 to-slate-950';

  const statusColorMap: Record<string, string> = {
    PendingConfirmation: 'bg-amber-500/10 text-amber-200 border-amber-400/60',
    Scheduled: 'bg-sky-500/10 text-sky-200 border-sky-400/60',
    InProgress: 'bg-emerald-500/10 text-emerald-200 border-emerald-400/60',
    Completed: 'bg-slate-500/20 text-slate-100 border-slate-300/60',
    Cancelled: 'bg-rose-500/10 text-rose-200 border-rose-400/60',
  };

  const statusChipClass =
    (job && statusColorMap[job.jobStatus]) ||
    'bg-slate-700/60 text-slate-100 border-slate-500/60';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 text-slate-50 px-4 py-6">
      <div className="w-full max-w-md rounded-[32px] border border-slate-800 bg-slate-950/90 shadow-[0_20px_60px_rgba(0,0,0,0.85)] relative overflow-hidden">
        {/* Phone top bezel */}
        <div className="flex justify-center pt-3">
          <div className="h-1 w-24 rounded-full bg-slate-700" />
        </div>

        <div className="relative flex h-[640px] flex-col">
          {/* Scrollable content area */}
          <div className="px-5 pt-3 pb-28 overflow-y-auto">
            <header className="mb-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex items-center rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1.5 text-[11px] text-slate-200 hover:bg-slate-900/80 transition"
              >
                <span className="mr-1 text-[13px]">←</span>
                Back
              </button>
              <div className="text-right">
                <div className="text-[11px] text-slate-400">Today&apos;s job</div>
                <div className="text-[11px] text-slate-500">
                  {job ? formatDate(job.scheduledDate) : ''}
                </div>
              </div>
            </header>

            {error && (
              <div className="mb-3 rounded-2xl border border-rose-500/70 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-100">
                {error}
              </div>
            )}

            {loading ? (
              <div className="space-y-3">
                <div className="h-28 rounded-2xl bg-slate-800/70 animate-pulse" />
                <div className="h-24 rounded-2xl bg-slate-800/70 animate-pulse" />
                <div className="h-24 rounded-2xl bg-slate-800/70 animate-pulse" />
              </div>
            ) : !job ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/70 px-4 py-8 text-center text-[12px] text-slate-400">
                Job not found. Please go back to Today and open the job again.
              </div>
            ) : (
              <>
                {/* Header card */}
                <section
                  className={`mb-3 rounded-2xl border px-3 py-3 bg-gradient-to-br ${headerGradient}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h1 className="text-[15px] font-semibold text-slate-50">
                        {job.clientName}
                      </h1>
                      <div className="mt-1 text-[11px] text-slate-300">
                        {job.addressFull}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">
                        {job.blockLabel || 'Block not set'}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusChipClass}`}
                      >
                        {job.jobStatus}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-slate-950/70 px-2 py-0.5 text-[10px] font-medium text-slate-100 border border-slate-700/70">
                        {job.isQuoteVisit ? 'Quote Visit' : job.serviceTypeLabel}
                      </span>
                      {durationLabel && (
                        <span className="inline-flex items-center rounded-full bg-slate-950/70 px-2 py-0.5 text-[10px] font-medium text-slate-100 border border-slate-700/70">
                          {durationLabel}
                        </span>
                      )}
                    </div>
                  </div>
                  {job.isQuoteVisit && (
                    <div className="mt-2 rounded-xl bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-100 border border-amber-400/40">
                      Short <span className="font-semibold">Quote Visit</span> (about
                      30 minutes) to see the house and confirm price.
                    </div>
                  )}
                </section>

                {/* Address + Maps */}
                <section className="mb-3 rounded-2xl border border-slate-800 bg-slate-950/80 px-3 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h2 className="text-[12px] font-semibold text-slate-100">
                        Address
                      </h2>
                      <p className="mt-1 text-[11px] text-slate-300">
                        {job.addressFull}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenMaps}
                      className="inline-flex h-[40px] items-center rounded-xl bg-emerald-500 px-3 text-[11px] font-semibold text-slate-950 shadow-sm shadow-emerald-500/40 hover:bg-emerald-400 transition"
                    >
                      Open in Maps
                    </button>
                  </div>
                </section>

                {/* Access info */}
                <section className="mb-3 rounded-2xl border border-slate-800 bg-slate-950/80 px-3 py-3">
                  <h2 className="text-[12px] font-semibold text-slate-100">
                    Access & Codes
                  </h2>
                  <div className="mt-2 space-y-1.5 text-[11px] text-slate-300">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Gate code</span>
                      <span className="font-mono">
                        {job.access.gateCode || '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Building entry</span>
                      <span className="font-mono">
                        {job.access.buildingEntryCode || '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Alarm code</span>
                      <span className="font-mono">
                        {job.access.alarmCode || '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Lockbox</span>
                      <span className="font-mono">
                        {job.access.lockboxCode || '—'}
                      </span>
                    </div>
                    <div className="mt-1">
                      <div className="text-slate-400">Parking</div>
                      <div>{job.access.parkingInstructions || '—'}</div>
                    </div>
                    {job.safetyNotes && (
                      <div className="mt-1">
                        <div className="text-slate-400">Safety notes</div>
                        <div>{job.safetyNotes}</div>
                      </div>
                    )}
                  </div>
                </section>

                {/* Pets */}
                <section className="mb-3 rounded-2xl border border-slate-800 bg-slate-950/80 px-3 py-3">
                  <h2 className="text-[12px] font-semibold text-slate-100">
                    Pets & Safety
                  </h2>
                  <div className="mt-2 text-[11px] text-slate-300">
                    <div>
                      <span className="text-slate-400">Pets in home: </span>
                      <span>
                        {job.pets.hasPets
                          ? job.pets.petDescription || 'Pets present'
                          : 'No pets reported'}
                      </span>
                    </div>
                  </div>
                </section>

                {/* Extras */}
                <section className="mb-3 rounded-2xl border border-slate-800 bg-slate-950/80 px-3 py-3">
                  <h2 className="text-[12px] font-semibold text-slate-100">
                    Extras for this visit
                  </h2>
                  <div className="mt-2 text-[11px] text-slate-300">
                    {job.extras && job.extras.length > 0 ? (
                      <ul className="space-y-1.5">
                        {job.extras.map(extra => (
                          <li
                            key={extra.code}
                            className="flex items-center gap-1.5"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            <span>{extra.label}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>No extras this visit.</p>
                    )}
                  </div>
                </section>

                {/* Notes */}
                <section className="mb-3 rounded-2xl border border-slate-800 bg-slate-950/80 px-3 py-3">
                  <h2 className="text-[12px] font-semibold text-slate-100">
                    Notes
                  </h2>
                  <div className="mt-2 space-y-2 text-[11px] text-slate-300">
                    <div>
                      <div className="text-slate-400">Notes from Owner</div>
                      <div>
                        {job.importantNotesForTeam
                          ? job.importantNotesForTeam
                          : 'No special instructions for this job.'}
                      </div>
                    </div>
                    <div className="border-t border-slate-800 pt-2">
                      <div className="flex items-center justify-between">
                        <div className="text-slate-400">Cleaner notes</div>
                        <button
                          type="button"
                          onClick={openNotesModal}
                          className="text-[11px] text-emerald-300 hover:text-emerald-200"
                        >
                          {job.cleanerNotes ? 'Edit notes' : 'Add notes'}
                        </button>
                      </div>
                      <div className="mt-1">
                        {job.cleanerNotes
                          ? job.cleanerNotes
                          : 'No cleaner notes yet.'}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Photos (simple preview if provided) */}
                {job.photos && job.photos.length > 0 && (
                  <section className="mb-3 rounded-2xl border border-slate-800 bg-slate-950/80 px-3 py-3">
                    <h2 className="text-[12px] font-semibold text-slate-100">
                      Photos
                    </h2>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {job.photos.slice(0, 6).map(photo => (
                        <div
                          key={photo.id}
                          className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900"
                        >
                          <img
                            src={photo.url}
                            alt={photo.caption || 'Job photo'}
                            className="h-20 w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    {job.photos.length > 6 && (
                      <p className="mt-1 text-[10px] text-slate-400">
                        + {job.photos.length - 6} more photos
                      </p>
                    )}
                  </section>
                )}
              </>
            )}
          </div>

          {/* Sticky action bar */}
          <div className="pointer-events-auto absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent px-5 pb-4 pt-3">
            {job && (
              <>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={openNotesModal}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-[11px] font-medium text-slate-100 hover:bg-slate-900/80 transition"
                  >
                    Add notes
                  </button>
                  <button
                    type="button"
                    onClick={handleAddPhotos}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-[11px] font-medium text-slate-100 hover:bg-slate-900/80 transition"
                  >
                    Add photos
                  </button>
                </div>

                {primaryCtaLabel && primaryCtaAction ? (
                  <button
                    type="button"
                    onClick={primaryCtaAction}
                    disabled={actionState === 'start' || actionState === 'finish'}
                    className="w-full h-[52px] rounded-2xl bg-emerald-500 text-[13px] font-semibold text-slate-950 shadow-md shadow-emerald-500/40 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
                  >
                    {actionState === 'start'
                      ? 'Starting...'
                      : actionState === 'finish'
                      ? 'Finishing...'
                      : primaryCtaLabel}
                  </button>
                ) : job && job.jobStatus === 'Completed' ? (
                  <div className="w-full h-[48px] rounded-2xl border border-emerald-400/70 bg-emerald-500/10 text-[12px] font-semibold text-emerald-200 flex items-center justify-center">
                    ✅ Job completed
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Notes modal */}
      {isNotesModalOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60">
          <div className="w-full max-w-md rounded-t-3xl border border-slate-800 bg-slate-950 px-4 pt-3 pb-4">
            <div className="mb-2 h-1 w-12 rounded-full bg-slate-700 mx-auto" />
            <h2 className="text-[13px] font-semibold text-slate-50 mb-2">
              Add notes
            </h2>
            <textarea
              value={notesDraft}
              onChange={e => setNotesDraft(e.target.value)}
              rows={5}
              className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-[12px] text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Write notes about this visit..."
            />
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsNotesModalOpen(false)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] text-slate-200 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={actionState === 'notes'}
                className="rounded-xl bg-emerald-500 px-3 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
              >
                {actionState === 'notes' ? 'Saving...' : 'Save notes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetailPage;

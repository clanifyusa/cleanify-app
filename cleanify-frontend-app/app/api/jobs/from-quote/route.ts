import { NextRequest, NextResponse } from 'next/server';

type Frequency = 'OneTime' | 'Weekly' | 'BiWeekly' | 'Monthly';
type TimeWindow = 'Morning' | 'Midday' | 'Afternoon' | 'Evening';
type JobStatus = 'Scheduled' | 'Completed' | 'Cancelled';

interface JobRecord {
  id: number;
  createdAt: string;
  updatedAt: string;

  dateISO: string;
  dayOfWeek: string;
  timeWindow: TimeWindow;

  clientName: string | null;
  propertyLabel: string | null;

  quoteId: number | null;
  frequency: Frequency;
  serviceType: string;
  totalCents: number;

  jobStatus: JobStatus;
}

const inMemoryJobs: JobRecord[] = [];
let lastJobId = 1;

function parseNumber(value: any, fallback = 0): number {
  const n = Number(value);
  if (Number.isNaN(n)) return fallback;
  return n;
}

function frequencyLabel(freq: Frequency): string {
  if (freq === 'OneTime') return 'one-time';
  if (freq === 'Weekly') return 'weekly';
  if (freq === 'BiWeekly') return 'every 2 weeks';
  if (freq === 'Monthly') return 'monthly';
  return String(freq);
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const quoteIdParam = url.searchParams.get('quoteId');

  let data = inMemoryJobs;

  if (quoteIdParam) {
    const quoteId = parseNumber(quoteIdParam, 0);
    data = data.filter((j) => j.quoteId === quoteId);
  }

  return NextResponse.json({
    data,
    count: data.length,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const quoteId = parseNumber(body.quoteId, 0) || null;
    const clientName: string | null = body.clientName ?? null;
    const propertyLabel: string | null = body.propertyLabel ?? null;
    const serviceType: string = body.serviceType || 'Standard';
    const frequency: Frequency = (body.frequency as Frequency) || 'OneTime';
    const timeWindow: TimeWindow =
      (body.timeWindow as TimeWindow) || 'Morning';

    const months = parseNumber(body.months, 6);
    const totalCents = parseNumber(body.totalCents, 0);

    const startDateISO =
      (body.startDateISO as string | undefined)?.slice(0, 10) || '';
    let startDate: Date;

    if (startDateISO) {
      // Use local-ish time to avoid timezone off-by-one
      startDate = new Date(`${startDateISO}T09:00:00`);
    } else {
      startDate = new Date();
      startDate.setDate(startDate.getDate() + 1);
    }

    if (!months || months < 1) {
      return NextResponse.json(
        { error: 'months must be at least 1.' },
        { status: 400 },
      );
    }

    if (!totalCents || totalCents <= 0) {
      return NextResponse.json(
        { error: 'totalCents must be greater than zero.' },
        { status: 400 },
      );
    }

    const dayNames = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];

    let stepDays = 0;
    let occurrences = 1;

    if (frequency === 'OneTime') {
      stepDays = 0;
      occurrences = 1;
    } else if (frequency === 'Weekly') {
      stepDays = 7;
      occurrences = months * 4; // approx 4 per month
    } else if (frequency === 'BiWeekly') {
      stepDays = 14;
      occurrences = months * 2;
    } else if (frequency === 'Monthly') {
      stepDays = 28;
      occurrences = months;
    }

    const nowIso = new Date().toISOString();
    const createdJobs: JobRecord[] = [];

    for (let i = 0; i < occurrences; i++) {
      const d = new Date(startDate);
      if (i > 0 && stepDays > 0) {
        d.setDate(startDate.getDate() + i * stepDays);
      }

      const dateISO = d.toISOString().slice(0, 10);
      const dayOfWeek = dayNames[d.getDay()];

      const job: JobRecord = {
        id: lastJobId++,
        createdAt: nowIso,
        updatedAt: nowIso,

        dateISO,
        dayOfWeek,
        timeWindow,

        clientName,
        propertyLabel,

        quoteId,
        frequency,
        serviceType,
        totalCents,

        jobStatus: 'Scheduled',
      };

      inMemoryJobs.push(job);
      createdJobs.push(job);
    }

    return NextResponse.json(
      {
        message: `Created ${createdJobs.length} ${frequencyLabel(
          frequency,
        )} jobs from quote.`,
        count: createdJobs.length,
        data: createdJobs,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('Error in POST /api/jobs/from-quote:', err);
    return NextResponse.json(
      { error: 'Failed to create jobs from quote.' },
      { status: 500 },
    );
  }
}

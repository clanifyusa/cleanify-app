import { NextRequest, NextResponse } from 'next/server';

type Frequency = 'OneTime' | 'Weekly' | 'BiWeekly' | 'Monthly';
type QuoteStatus = 'Draft' | 'Preliminary' | 'Sent' | 'Accepted' | 'Rejected';

interface StructureSnapshot {
  bedrooms: number | null;
  bathrooms: number | null;
  sizeCategory: string | null;
}

interface ExtraSnapshot {
  code: string;
  label: string;
  priceCents?: number;
}

interface QuoteRecord {
  id: number;
  createdAt: string;
  updatedAt: string;

  clientId: number | null;
  propertyId: number | null;
  leadId: number | null;

  clientName: string | null;
  propertyLabel: string | null;

  serviceType: string;
  conditionLevel: string;
  frequency: Frequency;

  structureSnapshot: StructureSnapshot | null;
  extrasSnapshot: ExtraSnapshot[];

  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;

  quoteStatus: QuoteStatus;
  validUntil: string | null;
  notes: string | null;
}

const inMemoryQuotes: QuoteRecord[] = [];
let lastId = 1;

function parseNumber(value: any, fallback = 0): number {
  const n = Number(value);
  if (Number.isNaN(n)) return fallback;
  return n;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const statusParam = url.searchParams.get('status');
  const clientNameParam = url.searchParams.get('clientName');

  let data = inMemoryQuotes;

  if (statusParam) {
    data = data.filter((q) => q.quoteStatus === statusParam);
  }

  if (clientNameParam) {
    const needle = clientNameParam.toLowerCase();
    data = data.filter((q) =>
      (q.clientName || '').toLowerCase().includes(needle),
    );
  }

  return NextResponse.json({
    data,
    count: data.length,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const totalCents = parseNumber(body.totalCents, 0);
    if (!totalCents || totalCents <= 0) {
      return NextResponse.json(
        { error: 'totalCents must be greater than zero.' },
        { status: 400 },
      );
    }

    const subtotalCents = parseNumber(
      body.subtotalCents,
      totalCents + parseNumber(body.discountCents, 0),
    );
    const discountCents = parseNumber(body.discountCents, 0);
    const taxCents = parseNumber(body.taxCents, 0);

    const nowIso = new Date().toISOString();

    const quoteStatus: QuoteStatus =
      body.quoteStatus &&
      ['Draft', 'Preliminary', 'Sent', 'Accepted', 'Rejected'].includes(
        body.quoteStatus,
      )
        ? body.quoteStatus
        : 'Preliminary';

    const record: QuoteRecord = {
      id: lastId++,
      createdAt: nowIso,
      updatedAt: nowIso,

      clientId:
        typeof body.clientId === 'number' ? body.clientId : null,
      propertyId:
        typeof body.propertyId === 'number' ? body.propertyId : null,
      leadId: typeof body.leadId === 'number' ? body.leadId : null,

      clientName: body.clientName ?? null,
      propertyLabel: body.propertyLabel ?? null,

      serviceType: body.serviceType || 'Standard',
      conditionLevel: body.conditionLevel || 'Normal',
      frequency: (body.frequency as Frequency) || 'OneTime',

      structureSnapshot: body.structureSnapshot ?? null,
      extrasSnapshot: Array.isArray(body.extrasSnapshot)
        ? body.extrasSnapshot
        : [],

      subtotalCents,
      discountCents,
      taxCents,
      totalCents,

      quoteStatus,
      validUntil: body.validUntil ?? null,
      notes: body.notes ?? null,
    };

    inMemoryQuotes.push(record);

    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error('Error in /api/quotes:', err);
    return NextResponse.json(
      { error: 'Failed to save quote.' },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const id = parseNumber(body.id, 0);

    if (!id) {
      return NextResponse.json(
        { error: 'id is required to update a quote.' },
        { status: 400 },
      );
    }

    const quote = inMemoryQuotes.find((q) => q.id === id);
    if (!quote) {
      return NextResponse.json(
        { error: 'Quote not found.' },
        { status: 404 },
      );
    }

    if (body.quoteStatus) {
      const status = String(body.quoteStatus) as QuoteStatus;
      const allowed: QuoteStatus[] = [
        'Draft',
        'Preliminary',
        'Sent',
        'Accepted',
        'Rejected',
      ];
      if (!allowed.includes(status)) {
        return NextResponse.json(
          { error: 'Invalid quoteStatus.' },
          { status: 400 },
        );
      }
      quote.quoteStatus = status;
    }

    if (typeof body.notes === 'string') {
      quote.notes = body.notes;
    }

    quote.updatedAt = new Date().toISOString();

    return NextResponse.json(quote, { status: 200 });
  } catch (err) {
    console.error('Error in PATCH /api/quotes:', err);
    return NextResponse.json(
      { error: 'Failed to update quote.' },
      { status: 500 },
    );
  }
}

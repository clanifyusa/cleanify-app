import { NextRequest, NextResponse } from 'next/server';

type Frequency = 'OneTime' | 'Weekly' | 'BiWeekly' | 'Monthly';

interface PricingRequestBody {
  sqft?: number;
  bedrooms?: number;
  bathrooms?: number;
  type?: string; // "Standard" | "Deep Clean" | "Move In/Out"
  frequency?: Frequency | string;
}

interface PricingResponseBody {
  finalPrice: number;
  estimatedHours: number;
}

/**
 * Core pricing engine (same rules we described for the backend).
 *
 * - Base rate: $0.15 per sqft
 * - Multipliers:
 *   - "Standard"       → 1.0
 *   - "Deep Clean"     → 1.5
 *   - "Move In/Out"    → 2.0
 * - Bathroom fee: +$25 per bathroom
 * - Frequency discounts:
 *   - Weekly    → 20% off
 *   - BiWeekly  → 15% off
 *   - Monthly   → 5% off
 */
function calculateQuoteCore(req: PricingRequestBody): PricingResponseBody {
  const sqft = Number(req.sqft ?? 0);
  const bathrooms = Number(req.bathrooms ?? 0);
  const bedrooms = Number(req.bedrooms ?? 0); // not used for price, could be used for time later
  const type = (req.type || 'Standard').trim();
  const frequency = (req.frequency || 'OneTime') as Frequency;

  const BASE_RATE = 0.15;

  let serviceMultiplier = 1.0;
  if (type === 'Deep Clean') {
    serviceMultiplier = 1.5;
  } else if (type === 'Move In/Out' || type === 'Move-In/Out') {
    serviceMultiplier = 2.0;
  }

  const baseCleaning = sqft * BASE_RATE * serviceMultiplier;
  const bathroomFee = bathrooms * 25;

  const rawBeforeDiscount = baseCleaning + bathroomFee;

  let frequencyDiscountRate = 0;
  if (frequency === 'Weekly') frequencyDiscountRate = 0.2;
  else if (frequency === 'BiWeekly') frequencyDiscountRate = 0.15;
  else if (frequency === 'Monthly') frequencyDiscountRate = 0.05;

  const frequencyDiscountAmount = rawBeforeDiscount * frequencyDiscountRate;
  const finalPrice = Math.max(0, rawBeforeDiscount - frequencyDiscountAmount);

  // Simple estimated hours:
  // assume roughly $40 per hour as an internal target
  const estimatedHoursRaw = finalPrice > 0 ? finalPrice / 40 : 1;
  const estimatedHours = Math.max(1, Number(estimatedHoursRaw.toFixed(1)));

  return {
    finalPrice: Number(finalPrice.toFixed(2)),
    estimatedHours,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PricingRequestBody;

    // Quick validation: must have at least some info
    const hasSqft = body.sqft != null && !Number.isNaN(Number(body.sqft));
    const hasBedsBaths =
      (body.bedrooms != null && !Number.isNaN(Number(body.bedrooms))) ||
      (body.bathrooms != null && !Number.isNaN(Number(body.bathrooms)));

    if (!hasSqft && !hasBedsBaths) {
      return NextResponse.json(
        {
          error: 'Please provide at least square footage or bedrooms/bathrooms.',
        },
        { status: 400 },
      );
    }

    const result = calculateQuoteCore(body);

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error('Error in /api/pricing/calculate:', err);
    return NextResponse.json(
      { error: 'Failed to calculate quote.' },
      { status: 500 },
    );
  }
}

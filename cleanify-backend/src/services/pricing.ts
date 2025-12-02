// src/services/pricing.ts
// Quoting Engine for Cleanify – uses dynamic pricing configuration from settings service.

import { getPricingConfig } from "./settings";

export interface QuoteResult {
  finalPrice: number;
  estimatedHours: number;
}

// Normalize any free-text key to a canonical form
function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z]/g, "");
}

/**
 * Core quote calculator.
 *
 * @param sqft - Property size in square feet
 * @param bedrooms - Number of bedrooms
 * @param bathrooms - Number of bathrooms
 * @param type - Service type string ("Standard", "Deep Clean", "Move-In/Out")
 * @param frequency - Frequency string ("Weekly", "Bi-weekly", "Monthly", "One Time")
 */
export function calculateQuote(
  sqft: number,
  bedrooms: number,
  bathrooms: number,
  type: string,
  frequency: string
): QuoteResult {
  const config = getPricingConfig();

  const {
    baseRatePerSqft,
    bathroomFee,
    sqftPerHour,
    hoursPerBedroom,
    hoursPerBathroom,
    minEstimatedHours,
    serviceMultipliers,
    minPrices,
    frequencyDiscounts,
  } = config;

  // Guard against negative or weird inputs
  const safeSqft = Math.max(0, sqft);
  const safeBedrooms = Math.max(0, bedrooms);
  const safeBathrooms = Math.max(0, bathrooms);

  const typeKey = normalizeKey(type || "standard");
  const frequencyKey = normalizeKey(frequency || "onetime");

  const serviceMultiplier =
    serviceMultipliers[typeKey] ?? serviceMultipliers["standard"];
  const frequencyDiscount = frequencyDiscounts[frequencyKey] ?? 0; // default: no discount

  // --- Price calculation ---

  // Base price from sqft and service type
  let basePrice =
    safeSqft * baseRatePerSqft * serviceMultiplier +
    safeBathrooms * bathroomFee;

  // Enforce minimums per service type if defined
  const minForType = minPrices[typeKey];
  if (typeof minForType === "number" && basePrice < minForType) {
    basePrice = minForType;
  }

  const discountAmount = basePrice * frequencyDiscount;
  const finalPriceRaw = basePrice - discountAmount;

  // Round to 2 decimal places for currency
  const finalPrice = Math.round(finalPriceRaw * 100) / 100;

  // --- Estimated hours calculation ---

  // Start from a sqft-based estimate
  let estimatedHours =
    (safeSqft / sqftPerHour) * serviceMultiplier +
    safeBedrooms * hoursPerBedroom +
    safeBathrooms * hoursPerBathroom;

  // Enforce a reasonable minimum job duration
  if (estimatedHours < minEstimatedHours) {
    estimatedHours = minEstimatedHours;
  }

  // Round to 1 decimal place
  estimatedHours = Math.round(estimatedHours * 10) / 10;

  return {
    finalPrice,
    estimatedHours,
  };
}

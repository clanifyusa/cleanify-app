// src/services/settings.ts
// Settings service for Owner Control Panel – holds dynamic pricing configuration in memory.
// In a real app this would be persisted to a database per owner_user_id.

export const DEFAULT_PRICING_CONFIG = {
  /**
   * Core price drivers
   */
  baseRatePerSqft: 0.15, // $ per sqft
  bathroomFee: 25, // extra $ per bathroom

  /**
   * Labor / time estimation assumptions
   */
  sqftPerHour: 400, // sqft per labor hour for a Standard cleaning
  hoursPerBedroom: 0.25,
  hoursPerBathroom: 0.5,
  minEstimatedHours: 2,

  /**
   * Service-type multipliers – normalized keys (see normalizeKey in pricing.ts)
   * "Standard"      -> "standard"
   * "Deep Clean"    -> "deepclean"
   * "Move-In/Out"   -> "moveinout"
   */
  serviceMultipliers: {
    standard: 1.0,
    deepclean: 1.5,
    moveinout: 2.0,
  } as Record<string, number>,

  /**
   * Minimum prices per service type (USD)
   */
  minPrices: {
    standard: 130,
    deepclean: 300,
    moveinout: 300,
  } as Record<string, number>,

  /**
   * Frequency discounts vs OneTime.
   * "One Time"   -> "onetime"
   * "Weekly"     -> "weekly"
   * "Bi-Weekly"  -> "biweekly"
   * "Monthly"    -> "monthly"
   */
  frequencyDiscounts: {
    onetime: 0,
    weekly: 0.2,
    biweekly: 0.15,
    monthly: 0.05,
  } as Record<string, number>,
};

export type PricingConfig = typeof DEFAULT_PRICING_CONFIG;

// In-memory store – simulates a DB row scoped by owner_user_id.
let currentPricingConfig: PricingConfig = { ...DEFAULT_PRICING_CONFIG };

/**
 * Returns the current pricing configuration.
 */
export function getPricingConfig(): PricingConfig {
  return currentPricingConfig;
}

/**
 * Updates the pricing configuration in memory.
 * Accepts a partial object so the Owner UI can update just a few fields.
 */
export function updatePricingConfig(
  newConfig: Partial<PricingConfig>
): PricingConfig {
  currentPricingConfig = {
    ...currentPricingConfig,
    ...newConfig,
    // For nested objects we prefer the caller to send full objects
    // (e.g. full serviceMultipliers) in this MVP.
  };

  return currentPricingConfig;
}

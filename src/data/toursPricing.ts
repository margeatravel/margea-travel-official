// Centralized tours pricing configuration for Stripe checkout
// Used by the create-tour-checkout edge function

export interface TourVariantPricing {
  id: string;
  title: string;
  adultPrice: number;
  childPrice: number | null; // null if no child pricing available
  /**
   * Optional price per day of the week, indexed like Date.getDay()
   * (0 = Sunday … 6 = Saturday). null = option not sold that day.
   * When set, adultPrice must be the lowest of these (used for "From $X").
   */
  weekdayPrices?: (number | null)[];
  /** Bokun experience ID of this option, when each option is a separate Bokun product. */
  bokunExperienceId?: string;
}

export interface TourPricing {
  id: string;
  title: string;
  currency: "USD" | "MXN";
  variants: TourVariantPricing[];
  timeSlots: string[];
  bokunExperienceId?: string; // Bokun experience ID for real-time availability
  /** Months (1-12) in which this tour operates. Omit for year-round tours. */
  seasonMonths?: number[];
  /** Message shown when a date outside the season is picked */
  seasonNote?: string;
  /** Days of the week (Date.getDay()) when the venue is closed. */
  closedWeekdays?: number[];
  /** Sublabel under "Adults" in the booking module (default "Age 13+"). */
  adultAgeLabel?: string;
}

// Standardized time slots for all tours
export const STANDARD_TIME_SLOTS = ["10:00 AM", "1:00 PM"];

// Master pricing config - single source of truth for checkout
export const toursPricing: TourPricing[] = [
  {
    id: "chichen-itza",
    title: "Chichen Itza Tour",
    currency: "USD",
    variants: [
      { id: "classic", title: "Classic", adultPrice: 102, childPrice: 62.93, bokunExperienceId: "670332" },
      { id: "mexico-plus", title: "Mexico Plus", adultPrice: 117, childPrice: 80.19, bokunExperienceId: "796134" },
      { id: "deluxe", title: "Deluxe with Cenote & Valladolid", adultPrice: 133, childPrice: 91.35, bokunExperienceId: "796133" },
    ],
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "akumal-sea-turtle",
    title: "Akumal Reef, Sea Turtle Sanctuary Swim",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 99, childPrice: 79 },
    ],
    bokunExperienceId: "870550",
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "dolphin-swim-experience",
    title: "Dolphin Swim Experience",
    currency: "USD",
    variants: [
      { id: "tulum-akumal", title: "Tulum – Akumal", adultPrice: 100, childPrice: 80, bokunExperienceId: "1028486" },
      { id: "playa-del-carmen-maroma", title: "Playa del Carmen – Maroma", adultPrice: 100, childPrice: 80, bokunExperienceId: "1028829" },
    ],
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "isla-mujeres",
    title: "Isla Mujeres Day Tour, Catamaran, Snorkeling & Beach Club",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 89, childPrice: 69 },
      { id: "premium", title: "Premium Ride (Dock fee included)", adultPrice: 109, childPrice: 85 },
    ],
    bokunExperienceId: "1076735",
    timeSlots: ["10:00 AM"], // tour de 7.5 h: sin salida por la tarde
  },
  {
    id: "extreme-adventuring",
    title: "Extreme Adventuring",
    currency: "USD",
    variants: [
      { id: "shared", title: "Shared ATV", adultPrice: 90, childPrice: 70 },
      { id: "individual", title: "Individual ATV", adultPrice: 110, childPrice: null },
    ],
    bokunExperienceId: "670333",
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "extreme-horseback-riding",
    title: "Extreme Horseback Riding",
    currency: "USD",
    variants: [
      { id: "shared", title: "Shared ATV", adultPrice: 130, childPrice: 100 },
      { id: "individual", title: "Individual ATV", adultPrice: 151, childPrice: null },
    ],
    bokunExperienceId: "670328",
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "cenote-adventuring",
    title: "Cenote Adventuring",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 80, childPrice: 60 },
    ],
    bokunExperienceId: "705158",
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "snorkeling-adventure",
    title: "Snorkeling Adventure",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 70, childPrice: 55 },
    ],
    bokunExperienceId: "670327",
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "private-snorkeling",
    title: "Private Snorkeling",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard (Min 6 people)", adultPrice: 116, childPrice: 90 },
    ],
    bokunExperienceId: "1128683",
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "city-taco-tour",
    title: "Beach Taco Tour",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 36, childPrice: 28 },
    ],
    bokunExperienceId: "725897",
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "wave-runner",
    title: "Puerto Maya Wave Runner",
    currency: "USD",
    variants: [
      { id: "double-30min", title: "Double – 30 min", adultPrice: 83, childPrice: null },
      { id: "double-1hour", title: "Double – 1 hour", adultPrice: 130, childPrice: null },
    ],
    timeSlots: ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM"],
  },
  {
    id: "mayan-jungle-tour",
    title: "Mayan Jungle Tour",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 69, childPrice: 49 },
    ],
    timeSlots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"],
  },
  {
    id: "whale-shark-snorkeling",
    title: "Whale Shark Snorkeling Adventure",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 201, childPrice: 201 },
    ],
    timeSlots: ["7:00 AM"],
    seasonMonths: [5, 6, 7, 8, 9],
    seasonNote: "Seasonal tour — available May through September only.",
  },
  // Coco Bongo (direct supplier rates, 20 Dec 2026). Prices change by day of the week.
  {
    id: "coco-bongo-cancun",
    title: "Coco Bongo Cancún",
    currency: "USD",
    variants: [
      { id: "drink-pack", title: "Drink Pack (Mon–Wed)", adultPrice: 70, childPrice: null, weekdayPrices: [null, 70, 70, 70, null, null, null] },
      { id: "regular", title: "Regular", adultPrice: 90, childPrice: null, weekdayPrices: [100, 90, 90, 90, 100, 125, null] },
      { id: "premium", title: "Premium", adultPrice: 125, childPrice: null, weekdayPrices: [125, 125, 125, 125, 140, 140, 140] },
      { id: "gold-member", title: "Gold Member", adultPrice: 160, childPrice: null, weekdayPrices: [160, 160, 160, 160, 170, 170, 170] },
      { id: "royal-service", title: "Royal Service (Sun–Wed)", adultPrice: 175, childPrice: null, weekdayPrices: [175, 175, 175, 175, null, null, null] },
      { id: "front-row", title: "Front Row", adultPrice: 195, childPrice: null, weekdayPrices: [195, 195, 195, 195, 210, 210, 210] },
    ],
    adultAgeLabel: "Age 18+ (ID required)",
    timeSlots: ["9:30 PM"],
  },
  {
    id: "coco-bongo-playa-del-carmen",
    title: "Coco Bongo Playa del Carmen",
    currency: "USD",
    variants: [
      { id: "drink-pack", title: "Drink Pack (Tue & Sun) / Ladies Night (Wed)", adultPrice: 70, childPrice: null, weekdayPrices: [70, null, 70, 80, null, null, null] },
      { id: "regular", title: "Regular", adultPrice: 90, childPrice: null, weekdayPrices: [90, null, 90, 90, 90, 90, 90] },
      { id: "premium", title: "Premium", adultPrice: 130, childPrice: null, weekdayPrices: [130, null, 130, 130, 130, 130, 130] },
      { id: "gold-member", title: "Gold Member", adultPrice: 160, childPrice: null, weekdayPrices: [160, null, 160, 160, 160, 160, 160] },
      { id: "royal-service", title: "Royal Service", adultPrice: 180, childPrice: null, weekdayPrices: [180, null, 180, 180, 180, 180, 180] },
      { id: "front-row", title: "Front Row", adultPrice: 190, childPrice: null, weekdayPrices: [190, null, 190, 190, 190, 190, 190] },
    ],
    timeSlots: ["10:00 PM"],
    closedWeekdays: [1],
    adultAgeLabel: "Age 18+ (ID required)",
    seasonNote: "Closed on Mondays. Prices vary by day of the week.",
  },
  // BORRADOR: sin horarios a propósito, así no se pueden pagar hasta confirmarlos
  {
    id: "holbox-plus-cenote",
    title: "Holbox Plus with Cenote Yalahau",
    currency: "USD",
    variants: [{ id: "standard", title: "Standard", adultPrice: 147, childPrice: null }],
    bokunExperienceId: "1067887",
    timeSlots: [],
  },
  {
    id: "holbox-essentials",
    title: "Holbox Essentials Day Trip",
    currency: "USD",
    variants: [{ id: "standard", title: "Standard", adultPrice: 110, childPrice: null }],
    bokunExperienceId: "1042784",
    timeSlots: [],
  },
  {
    id: "tulum-casa-tortuga",
    title: "Tulum Ruins & Casa Tortuga Cenotes",
    currency: "USD",
    variants: [{ id: "standard", title: "Standard", adultPrice: 126, childPrice: null }],
    bokunExperienceId: "1107394",
    timeSlots: [],
  },
  {
    id: "kaan-luum-cenotes",
    title: "Kaan Luum Lagoon & Cenotes",
    currency: "USD",
    variants: [{ id: "standard", title: "Standard", adultPrice: 130, childPrice: null }],
    bokunExperienceId: "876336",
    timeSlots: [],
  },
  {
    id: "cirque-du-soleil-joya",
    title: "Cirque du Soleil JOYÀ – Show Only",
    currency: "USD",
    variants: [{ id: "standard", title: "Standard", adultPrice: 119, childPrice: null }],
    bokunExperienceId: "994901",
    timeSlots: [],
  },
  // Packages
  {
    id: "extreme-snorkeling-package",
    title: "Extreme Adventuring + Snorkeling Adventure Package",
    currency: "USD",
    variants: [
      { id: "shared", title: "Shared ATV", adultPrice: 136, childPrice: 100 },
      { id: "individual", title: "Individual ATV", adultPrice: 156, childPrice: null },
    ],
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "full-experience-two-days",
    title: "Full Experience Adventure Two Days ATV Package",
    currency: "USD",
    variants: [
      { id: "shared", title: "Shared ATV", adultPrice: 196, childPrice: 150 },
      { id: "individual", title: "Individual ATV", adultPrice: 226, childPrice: null },
    ],
    timeSlots: STANDARD_TIME_SLOTS,
  },
  {
    id: "snorkeling-cenote-package",
    title: "Snorkeling Adventure with Cenote Adventure Package",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 120, childPrice: 90 },
    ],
    timeSlots: STANDARD_TIME_SLOTS,
  },
];

// Helper to find tour pricing by ID
export function getTourPricing(tourId: string): TourPricing | undefined {
  return toursPricing.find((t) => t.id === tourId);
}

// Helper to find variant pricing
export function getVariantPricing(tourId: string, variantId: string): TourVariantPricing | undefined {
  const tour = getTourPricing(tourId);
  return tour?.variants.find((v) => v.id === variantId);
}

// Adult price of a variant on a given date (day-of-week pricing aware).
// Returns null when the variant is not sold that day.
export function getVariantAdultPriceForDate(
  variant: TourVariantPricing,
  date: Date | undefined | null
): number | null {
  if (!variant.weekdayPrices || !date) return variant.adultPrice;
  const price = variant.weekdayPrices[date.getDay()];
  return price ?? null;
}

// Get the lowest adult price for a tour (used by listing cards "From $X")
export function getFromPrice(tourId: string): number {
  const tour = getTourPricing(tourId);
  if (!tour || tour.variants.length === 0) return 0;
  return Math.min(...tour.variants.map((v) => v.adultPrice));
}

// Get shared/individual pricing structure for cards with dual pricing
export function getCardPricing(tourId: string): {
  shared?: { currentPrice: number };
  individual?: { currentPrice: number };
  currentPrice?: number;
} {
  const tour = getTourPricing(tourId);
  if (!tour) return { currentPrice: 0 };
  
  if (tour.variants.length === 2) {
    const sorted = [...tour.variants].sort((a, b) => a.adultPrice - b.adultPrice);
    // Check if variants represent shared/individual pattern
    const lowerId = sorted[0].id.toLowerCase();
    const upperId = sorted[1].id.toLowerCase();
    if (
      (lowerId.includes("shared") && upperId.includes("individual")) ||
      (lowerId.includes("double") && upperId.includes("single"))
    ) {
      return {
        shared: { currentPrice: sorted[0].adultPrice },
        individual: { currentPrice: sorted[1].adultPrice },
      };
    }
  }
  
  return { currentPrice: getFromPrice(tourId) };
}

// Calculate total price
export function calculateTotalPrice(
  tourId: string,
  variantId: string,
  adults: number,
  children: number
): { total: number; currency: string } | null {
  const tour = getTourPricing(tourId);
  const variant = getVariantPricing(tourId, variantId);
  
  if (!tour || !variant) {
    console.warn(`[PRICING WARNING] Missing pricing for tour: ${tourId}, variant: ${variantId}`);
    return null;
  }
  
  const adultTotal = adults * variant.adultPrice;
  const childTotal = children * (variant.childPrice || 0);
  
  return {
    total: adultTotal + childTotal,
    currency: tour.currency,
  };
}

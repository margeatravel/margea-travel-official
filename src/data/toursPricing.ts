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
  /** Sublabel under "Children" in the booking module (default "Age 4-12"). */
  childAgeLabel?: string;
  /** Set when the price is per vehicle, not per person: "adults" then counts vehicles. */
  unit?: {
    one: string; many: string; note: string; oneEs: string; manyEs: string;
    /** "From, per …" line of the mobile bar and short capacity for the cart. */
    per: string; perEs: string; capacity: string;
  };
  /** Set when there is no pick-up and guests go straight to the provider. */
  meetingPoint?: string;
  /** Extras the guest pays on site: shown before paying and on the confirmation page. */
  payOnSite?: { en: string[]; es: string[] };
}

// timeSlots = supplier departure times. Tours with a bokunExperienceId show live departures instead.
// Master pricing config - single source of truth for checkout
export const toursPricing: TourPricing[] = [
  {
    id: "chichen-itza",
    title: "Chichen Itza Tour",
    currency: "USD",
    variants: [
      { id: "classic", title: "Classic", adultPrice: 80, childPrice: 62.93, bokunExperienceId: "670332" },
      { id: "mexico-plus", title: "Mexico Plus", adultPrice: 107, childPrice: 74, bokunExperienceId: "796134" },
      { id: "deluxe", title: "Deluxe with Cenote & Valladolid", adultPrice: 123, childPrice: 84, bokunExperienceId: "796133" },
    ],
    timeSlots: ["7:00 AM"],
  },
  {
    id: "akumal-sea-turtle",
    title: "Akumal Reef, Sea Turtle Sanctuary Swim",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 100, childPrice: 79 },
    ],
    bokunExperienceId: "870550",
    timeSlots: ["7:00 AM"],
  },
  {
    id: "dolphin-swim-experience",
    title: "Dolphin Swim Experience",
    currency: "USD",
    variants: [
      { id: "tulum-akumal", title: "Tulum – Akumal", adultPrice: 100, childPrice: 100, bokunExperienceId: "1028486" },
      { id: "playa-del-carmen-maroma", title: "Playa del Carmen – Maroma", adultPrice: 100, childPrice: 100, bokunExperienceId: "1028829" },
    ],
    timeSlots: ["10:00 AM", "12:00 PM", "2:00 PM"],
  },
  {
    id: "isla-mujeres",
    title: "Isla Mujeres Day Tour, Catamaran, Snorkeling & Beach Club",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 90, childPrice: 69 },
      { id: "premium", title: "Premium Ride (Dock fee included)", adultPrice: 109, childPrice: 85 },
    ],
    bokunExperienceId: "1076735",
    timeSlots: ["10:00 AM", "1:00 PM"],
  },
  {
    id: "extreme-adventuring",
    title: "Extreme Adventuring",
    currency: "USD",
    variants: [
      { id: "shared", title: "Shared ATV", adultPrice: 114, childPrice: 90 },
      { id: "individual", title: "Individual ATV", adultPrice: 137, childPrice: null },
    ],
    bokunExperienceId: "670333",
    timeSlots: ["9:30 AM", "1:30 PM"],
  },
  {
    id: "extreme-horseback-riding",
    title: "Extreme Horseback Riding",
    currency: "USD",
    variants: [
      { id: "shared", title: "Shared ATV", adultPrice: 149, childPrice: 100 },
      { id: "individual", title: "Individual ATV", adultPrice: 172, childPrice: null },
    ],
    bokunExperienceId: "670328",
    timeSlots: ["9:30 AM", "1:30 PM"],
  },
  {
    id: "cenote-adventuring",
    title: "Cenote Adventuring",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 91, childPrice: 60 },
    ],
    bokunExperienceId: "705158",
    timeSlots: ["9:30 AM", "1:30 PM"],
  },
  {
    id: "snorkeling-adventure",
    title: "Snorkeling Adventure",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 68, childPrice: 55 },
    ],
    bokunExperienceId: "670327",
    timeSlots: ["10:00 AM", "2:00 PM"],
  },
  {
    id: "private-snorkeling",
    title: "Private Snorkeling",
    currency: "USD",
    variants: [
      { id: "standard", title: "Private boat (up to 6 people)", adultPrice: 700, childPrice: null },
    ],
    bokunExperienceId: "1128683",
    unit: {
      one: "Private boat", many: "Private boats", note: "Price per boat, up to 6 people. Ages 6 to 65",
      oneEs: "lancha privada", manyEs: "lanchas privadas", per: "boat (up to 6 people)", perEs: "lancha (hasta 6 personas)", capacity: "up to 6 people each",
    },
    timeSlots: ["10:00 AM", "2:00 PM"],
  },
  {
    id: "city-taco-tour",
    title: "Beach Taco Tour",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 56, childPrice: 28 },
    ],
    bokunExperienceId: "725897",
    timeSlots: ["10:00 AM", "2:00 PM"],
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
    unit: {
      one: "Wave runner", many: "Wave runners", note: "Up to 2 people each. Driver 18+, passenger 13+",
      oneEs: "moto", manyEs: "motos", per: "wave runner (2 people)", perEs: "moto (2 personas)", capacity: "up to 2 people each",
    },
    meetingPoint: "Puerto Maya, Blvd. Kukulcán Km 16.296, Zona Hotelera, Cancún",
  },
  {
    // Dream Jet Skis. Same extras in supabase/functions/_shared/providers.ts (confirmation email)
    id: "sea-doo-jet-ski",
    title: "Sea-Doo Jet Ski Cancún",
    currency: "MXN",
    variants: [
      { id: "1-hour", title: "1 hour", adultPrice: 1900, childPrice: null },
    ],
    timeSlots: ["6:30 AM", "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"],
    unit: {
      one: "Jet ski", many: "Jet skis", note: "Up to 2 people each",
      oneEs: "jet ski", manyEs: "jet skis", per: "jet ski (2 people)", perEs: "jet ski (2 personas)", capacity: "up to 2 people each",
    },
    meetingPoint: "Marina Kaybal, Blvd. Kukulcán Km 3.5, Zona Hotelera, Cancún",
    payOnSite: {
      en: ["Dock fee: $150 MXN per person"],
      es: ["Muelle: $150 MXN por persona"],
    },
  },
  {
    id: "mayan-jungle-tour",
    title: "Mayan Jungle Tour",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 69, childPrice: 49 },
    ],
    timeSlots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"],
    childAgeLabel: "Age 6-12",
    meetingPoint: "Puerto Maya, Blvd. Kukulcán Km 16.296, Zona Hotelera, Cancún",
  },
  {
    id: "whale-shark-snorkeling",
    title: "Whale Shark Snorkeling Adventure",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 201, childPrice: 201 },
    ],
    timeSlots: ["7:00 AM"],
    childAgeLabel: "Age 5-12",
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
  // Grupo Xcaret parks, sold through Grupo Extreme (What To Do In Cancun). Public prices = the supplier's
  // public pages (25 Dec 2026). Only Xcaret Plus publishes a child price (ages 5-11, 25% off);
  // the other pages list one price per person, so children pay the same.
  // Raised above the supplier page so no sale loses money at the high-season net after ~5% Stripe:
  // Xcaret admission 134 -> 143 (net 135.84) and Xcaret Plus child admission 132.75 -> 134 (net 127.05).
  {
    id: "xcaret",
    title: "Xcaret",
    currency: "USD",
    variants: [
      { id: "admission", title: "Admission only", adultPrice: 143, childPrice: 143 },
      { id: "from-cancun", title: "With transportation from Cancún", adultPrice: 170, childPrice: 170 },
      { id: "from-playa-del-carmen", title: "With transportation from Playa del Carmen", adultPrice: 160, childPrice: 160 },
    ],
    timeSlots: ["8:30 AM"],
    childAgeLabel: "Under 12 (same price)",
  },
  {
    id: "xcaret-plus",
    title: "Xcaret Plus",
    currency: "USD",
    variants: [
      { id: "admission", title: "Admission only", adultPrice: 177, childPrice: 134 },
      { id: "from-cancun", title: "With transportation from Cancún", adultPrice: 213, childPrice: 159.75 },
      { id: "from-playa-del-carmen", title: "With transportation from Playa del Carmen", adultPrice: 202, childPrice: 151.5 },
    ],
    timeSlots: ["8:30 AM"],
    childAgeLabel: "Age 5-11",
  },
  {
    id: "xel-ha",
    title: "Xel-Há All Inclusive",
    currency: "USD",
    variants: [
      { id: "admission", title: "Admission only", adultPrice: 131, childPrice: 131 },
      { id: "from-cancun", title: "With transportation from Cancún", adultPrice: 167, childPrice: 167 },
    ],
    timeSlots: ["8:30 AM"],
    childAgeLabel: "Under 12 (same price)",
  },
  {
    id: "xoximilco",
    title: "Xoximilco",
    currency: "USD",
    variants: [
      { id: "admission", title: "Admission only (Mon–Sat)", adultPrice: 111, childPrice: 111 },
      { id: "from-cancun", title: "With transportation from Cancún (Mon–Sat)", adultPrice: 137, childPrice: 137 },
      { id: "from-playa-del-carmen", title: "With transportation from Playa del Carmen (Mon–Sat)", adultPrice: 147, childPrice: 147 },
    ],
    timeSlots: ["7:00 PM"],
    closedWeekdays: [0],
    childAgeLabel: "Under 12 (same price)",
    seasonNote: "Open Monday to Saturday. Closed on Sundays.",
  },
  // Packages
  {
    id: "extreme-snorkeling-package",
    title: "Extreme Adventuring + Snorkeling Adventure Package",
    currency: "USD",
    variants: [
      { id: "shared", title: "Shared ATV", adultPrice: 163, childPrice: 100 },
      { id: "individual", title: "Individual ATV", adultPrice: 183, childPrice: null },
    ],
    timeSlots: ["9:30 AM"],
  },
  {
    id: "full-experience-two-days",
    title: "Full Experience Adventure Two Days ATV Package",
    currency: "USD",
    variants: [
      { id: "shared", title: "Shared ATV", adultPrice: 223, childPrice: 150 },
      { id: "individual", title: "Individual ATV", adultPrice: 239, childPrice: null },
    ],
    timeSlots: ["9:30 AM"],
  },
  {
    id: "snorkeling-cenote-package",
    title: "Snorkeling Adventure with Cenote Adventure Package",
    currency: "USD",
    variants: [
      { id: "standard", title: "Standard", adultPrice: 137, childPrice: 90 },
    ],
    timeSlots: ["9:30 AM", "1:30 PM"],
  },
];

// Helper to find tour pricing by ID
export function getTourPricing(tourId: string): TourPricing | undefined {
  return toursPricing.find((t) => t.id === tourId);
}

// "2 Adults", or "2 Wave runners" when the tour is priced per vehicle
export function adultCountLabel(tourId: string, count: number): string {
  const unit = getTourPricing(tourId)?.unit;
  const label = unit ? (count === 1 ? unit.one : unit.many) : count === 1 ? "Adult" : "Adults";
  return `${count} ${label}`;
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

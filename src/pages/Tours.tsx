import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TourCard } from "@/components/TourCard";
import { useLanguage } from "@/components/LanguageToggle";
import { ActivityHero } from "@/components/ActivityHero";
import { chichenItzaTour, getTotalReviews } from "@/data/chichenItzaTour";
import { akumalTour } from "@/data/akumalTour";
import { dolphinTour, getTotalReviews as getDolphinTotalReviews, getBestRating as getDolphinBestRating } from "@/data/dolphinTour";
import { getFromPrice, getCardPricing, getTourPricing } from "@/data/toursPricing";
import { whaleSharkCover } from "@/data/whaleSharkImages";
import { media, mediaImg } from "@/lib/media";
import { useSearchParams } from "react-router-dom";

const translations = {
  en: {
    title: "Tours & Activities",
    subtitle: "Explore the best experiences in Riviera Maya",
    packagesSection: "Packages",
    toursSection: "Tours",
    partySection: "Party",
  },
  es: {
    title: "Tours y Actividades",
    subtitle: "Explora las mejores experiencias en Riviera Maya",
    packagesSection: "Paquetes",
    toursSection: "Tours",
    partySection: "Party",
  },
};

const tours = [
  {
    id: "extreme-adventuring",
    image: mediaImg("/tour-images/extreme-adventuring-2.png", 800),
    title: "Extreme Adventuring",
    subtitle: "ATV, Zipline, Cenote and Mayan Show",
    duration: "4 hours",
    rating: 5.0,
    reviews: 3692,
    highlights: ["ATV ride", "5 ziplines circuit", "Natural open cenote", "Tequila tasting"],
    pricing: getCardPricing("extreme-adventuring"),
  },
  {
    id: "extreme-horseback-riding",
    image: mediaImg("/tour-images/horseback-1.png", 800),
    title: "Extreme Horseback Riding",
    subtitle: "Horseback and ATV circuit, Zipline, cenote and Mayan show",
    duration: "4 hours",
    rating: 4.6,
    reviews: 1483,
    highlights: ["ATV ride", "Horseback ride", "5 ziplines circuit", "Natural open cenote"],
    pricing: getCardPricing("extreme-horseback-riding"),
  },
  {
    id: "private-snorkeling",
    image: mediaImg("/tour-images/snorkeling-1.png", 800),
    title: "Private Snorkeling",
    subtitle: "Private boat ride & Snorkeling in Puerto Morelos",
    duration: "4 hours",
    rating: 4.8,
    reviews: 892,
    minPeople: "per boat, up to 6 people",
    highlights: ["Unlimited drinks onboard", "Private boat for group", "Fresh ceviche served", "Priority check-in"],
    pricing: { currentPrice: getFromPrice("private-snorkeling") },
  },
  {
    id: "snorkeling-adventure",
    image: media("/tour-images/snorkeling-adventure-cover.jpg"),
    title: "Snorkeling Adventure",
    subtitle: "Snorkel the biggest reef in 'The Americas'",
    duration: "4 hours",
    rating: 4.7,
    reviews: 1057,
    highlights: ["Snorkel in reef", "Snack beachside", "Puerto Morelos tour", "Tequila tasting"],
    pricing: { currentPrice: getFromPrice("snorkeling-adventure") },
  },
  {
    id: "cenote-adventuring",
    image: media("/tour-images/cenote-1.png"),
    title: "Cenote Adventuring",
    subtitle: "3 cenote boutique experience, Mayan show with snack",
    duration: "4 hours",
    rating: 4.5,
    reviews: 1982,
    highlights: ["Cenote with waterfall", "Cenote with cavern", "Cenote with zipline", "Tequila tasting"],
    pricing: { currentPrice: getFromPrice("cenote-adventuring") },
  },
  {
    id: "city-taco-tour",
    image: mediaImg("/tour-images/taco-1.png", 800),
    title: "Beach Taco Tour",
    subtitle: "Beachside tacos & town tour with tequila tasting (From Cancun)",
    duration: "4 hours",
    rating: 4.5,
    reviews: 1548,
    highlights: ["3 taco spots", "Puerto Morelos stroll", "Ice cream stop", "Tequila tasting"],
    pricing: { currentPrice: getFromPrice("city-taco-tour") },
  },
];

// Chichen Itza tour card data - derived from single source of truth
const chichenItzaCard = {
  id: chichenItzaTour.slug,
  image: media("/tour-images/chichen-itza-pyramid.jpg"),
  title: chichenItzaTour.title,
  subtitle: "Visit one of the New 7 Wonders of the World",
  duration: chichenItzaTour.duration,
  rating: chichenItzaTour.rating,
  reviews: getTotalReviews(),
  highlights: [
    "Chichen Itza guided tour",
    "Cenote visit & swimming",
    "Visit to Valladolid",
    "Luxury air-conditioned bus",
  ],
  pricing: {
    currentPrice: getFromPrice("chichen-itza"),
  },
};

// Akumal tour card data - derived from single source of truth
const akumalCard = {
  id: akumalTour.slug,
  image: media("/tour-images/akumal-turtle-cover.jpg"),
  title: akumalTour.title,
  subtitle: "Swim with sea turtles in their natural habitat",
  duration: "4 hours",
  rating: akumalTour.rating,
  reviews: akumalTour.reviewsCount,
  highlights: [
    "Snorkel with sea turtles",
    "Professional equipment included",
    "Round-trip transportation",
    "Expert guides",
  ],
  pricing: {
    currentPrice: getFromPrice("akumal-sea-turtle"),
  },
};

// Dolphin tour card data - derived from single source of truth
const dolphinCard = {
  id: dolphinTour.slug,
  image: dolphinTour.cardImage,
  title: dolphinTour.title,
  subtitle: "Interactive dolphin experience in crystal clear waters",
  duration: "2-4 hours",
  rating: getDolphinBestRating(),
  reviews: getDolphinTotalReviews(),
  highlights: [
    "Swim with dolphins",
    "Free Wi-Fi & showers",
    "Lockers included",
    "Two locations available",
  ],
  pricing: {
    currentPrice: getFromPrice("dolphin-swim-experience"),
  },
};

// Wave Runner card
const waveRunnerCard = {
  id: "wave-runner",
  image: media("/tour-images/wave-runner-1.jpeg"),
  title: "Puerto Maya Wave Runner",
  subtitle: "Adrenaline ride across the Nichupté Lagoon",
  duration: "30 min – 1 hour",
  rating: 4.7,
  reviews: 1245,
  highlights: ["Single or double wave runner", "Expert safety briefing", "Nichupté Lagoon mangroves", "Marina facilities included"],
  pricing: {
    currentPrice: getFromPrice("wave-runner"),
  },
};

// Sea-Doo jet ski card (also shown on /yachts)
export const jetSkiCard = {
  id: "sea-doo-jet-ski",
  image: "/tour-images/jet-ski/sea-doo-card.webp",
  title: "Sea-Doo Jet Ski Cancún",
  subtitle: "Drive your own jet ski in the Mexican Caribbean",
  duration: "1 hour",
  rating: 0,
  reviews: 0,
  hideRating: true,
  currency: "MXN" as const,
  highlights: ["Price per jet ski, up to 2 people", "No experience needed", "Bluetooth audio for your music"],
  minPeople: "per jet ski",
  pricing: { currentPrice: getFromPrice("sea-doo-jet-ski") },
};

// Mayan Jungle Tour card
const mayanJungleCard = {
  id: "mayan-jungle-tour",
  image: media("/tour-images/mayan-jungle-tour-1.jpeg"),
  title: "Mayan Jungle Tour",
  subtitle: "Speed boat, snorkeling & sacred Mayan ceremony",
  duration: "3 hours",
  rating: 4.6,
  reviews: 1832,
  highlights: ["Drive your own speed boat", "Snorkel Punta Nizuc Reef", "Mayan ceremony experience", "Traditional Mayan meal"],
  pricing: {
    currentPrice: getFromPrice("mayan-jungle-tour"),
  },
};

// Whale Shark card (seasonal: May–September)
const whaleSharkCard = {
  id: "whale-shark-snorkeling",
  image: whaleSharkCover,
  title: "Whale Shark Snorkeling Adventure",
  subtitle: "Swim with the gentle giants of the Caribbean (May–September)",
  duration: "7-8 hours",
  rating: 4.9,
  reviews: 742,
  highlights: ["Swim with whale sharks", "Certified bilingual guides", "Extra snorkeling stop", "Ceviche & drinks on board"],
  pricing: { currentPrice: getFromPrice("whale-shark-snorkeling") },
};

// Isla Mujeres catamaran card
const islaMujeresCard = {
  id: "isla-mujeres",
  image: mediaImg("/property-images/isla-mujeres-hero.webp", 800),
  title: "Isla Mujeres Catamaran, Snorkeling & Beach Club",
  subtitle: "Full day at sea with open bar and buffet lunch",
  duration: "7.5 hours (approx.)",
  rating: 0,
  reviews: 0,
  hideRating: true,
  highlights: ["Reef snorkeling", "Open bar on board", "Beach club buffet lunch", "Free time downtown"],
  pricing: { currentPrice: getFromPrice("isla-mujeres") },
};

// Party: Coco Bongo show & disco (direct supplier, day-of-week pricing)
export const partyCards = [
  {
    id: "coco-bongo-cancun",
    image: "/tour-images/coco-bongo/coco-bongo-fiesta-confeti.webp",
    title: "Coco Bongo Cancún",
    subtitle: "Show & Disco in the Hotel Zone",
    duration: "Night show",
    rating: 0,
    reviews: 0,
    highlights: ["Live show & acrobats", "Drinks by ticket type", "Gold Member & Front Row", "18+ only"],
    pricing: { currentPrice: getFromPrice("coco-bongo-cancun") },
  },
  {
    id: "coco-bongo-playa-del-carmen",
    image: "/tour-images/coco-bongo/coco-bongo-playa-fachada.webp",
    title: "Coco Bongo Playa del Carmen",
    subtitle: "Show & Disco in Playa del Carmen (closed Mondays)",
    duration: "Night show",
    rating: 0,
    reviews: 0,
    highlights: ["Live show & acrobats", "Ladies Night Wednesdays", "Gold Member & Front Row", "18+ only"],
    pricing: { currentPrice: getFromPrice("coco-bongo-playa-del-carmen") },
  },
];

// Parks: Grupo Xcaret (admission only or with round-trip transportation)
export const parkCards = [
  {
    id: "xcaret",
    image: "/tour-images/xcaret/xcaret-caleta-vista-aerea.webp",
    title: "Xcaret",
    subtitle: "Underground rivers, wildlife and the México Espectacular show",
    duration: "Full day",
    rating: 0,
    reviews: 0,
    highlights: ["3 underground rivers", "Beach & natural pools", "Aquarium, aviary & butterflies", "Night show included"],
    pricing: { currentPrice: getFromPrice("xcaret") },
  },
  {
    id: "xcaret-plus",
    image: "/tour-images/xcaret-plus/xcaret-plus-cascada-entrada.webp",
    title: "Xcaret Plus",
    subtitle: "Xcaret with buffet lunch, lockers and snorkel gear",
    duration: "Full day",
    rating: 0,
    reviews: 0,
    highlights: ["Buffet lunch & drinks", "Plus Area lockers", "Snorkel gear included", "Night show included"],
    pricing: { currentPrice: getFromPrice("xcaret-plus") },
  },
  {
    id: "xel-ha",
    image: "/tour-images/xel-ha/xel-ha-caleta-vista-aerea.webp",
    title: "Xel-Há All Inclusive",
    subtitle: "Snorkeling in a natural inlet, food and open bar included",
    duration: "Full day",
    rating: 0,
    reviews: 0,
    highlights: ["Unlimited snorkeling", "Buffets & open bar", "River tubing", "Zip-lines & cliff jumps"],
    pricing: { currentPrice: getFromPrice("xel-ha") },
  },
  {
    id: "xoximilco",
    image: "/tour-images/xoximilco/xoximilco-fiesta-trajinera.webp",
    title: "Xoximilco",
    subtitle: "Mexican fiesta on a trajinera in Cancún (Mon–Sat)",
    duration: "3 hours (night)",
    rating: 0,
    reviews: 0,
    highlights: ["Trajinera canal ride", "Mexican dinner menu", "Open bar", "Live mariachi & more"],
    pricing: { currentPrice: getFromPrice("xoximilco") },
  },
];

const packages = [
  {
    id: "extreme-snorkeling-package",
    image: media("/tour-images/extreme-combo-1.png"),
    title: "Extreme Adventuring + Snorkeling Adventure Package",
    subtitle: "Extreme Adventuring Package",
    duration: "8 hours",
    rating: 4.8,
    reviews: 892,
    highlights: ["ATV jungle adventure", "Caribbean snorkeling", "Cenote visit", "Mayan show"],
    pricing: getCardPricing("extreme-snorkeling-package"),
  },
  {
    id: "full-experience-two-days",
    image: media("/tour-images/extreme-adventuring-1.png"),
    title: "Full Experience Adventure Two Days ATV Package",
    subtitle: "Extreme Adventuring Package",
    duration: "2 days",
    rating: 4.9,
    reviews: 634,
    highlights: ["2 full days of adventure", "Multiple cenotes", "Zipline circuits", "Mayan show"],
    pricing: getCardPricing("full-experience-two-days"),
  },
  {
    id: "snorkeling-cenote-package",
    image: mediaImg("/tour-images/cenote-2.png", 800),
    title: "Snorkeling Adventure with Cenote Adventure Package",
    subtitle: "Extreme Adventuring Package",
    duration: "6 hours",
    rating: 4.7,
    reviews: 1124,
    highlights: ["Great Maya Reef snorkel", "3 private cenotes", "Beachside snack", "Tequila tasting"],
    pricing: { currentPrice: getFromPrice("snorkeling-cenote-package") },
  },
];

// All tour cards in display order (also used by the home carousel)
export const allTourCards = [chichenItzaCard, islaMujeresCard, whaleSharkCard, akumalCard, dolphinCard, ...tours, waveRunnerCard, jetSkiCard, mayanJungleCard, ...parkCards, ...partyCards];

// Tours bookable this month: seasonal tours (e.g. whale sharks, May–September) drop out of
// "popular" lists when out of season. The full /tours page still lists everything.
export const inSeasonTourCards = allTourCards.filter((tour: { id: string }) => {
  const months = getTourPricing(tour.id)?.seasonMonths;
  return !months || months.includes(new Date().getMonth() + 1);
});

export default function Tours() {
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const matches = (card: any) =>
    !query || norm(card.title).includes(norm(query)) || norm(card.subtitle || "").includes(norm(query));
  const filteredPackages = packages.filter(matches);
  const partyIds = new Set(partyCards.map((c) => c.id));
  // Parks live on their own page (/xcaret-parks)
  const parkIds = new Set(parkCards.map((c) => c.id));
  const filteredTours = allTourCards.filter((c) => !partyIds.has(c.id) && !parkIds.has(c.id)).filter(matches);
  const filteredParty = partyCards.filter(matches);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Riviera Maya Tours & Excursions | Margea"
        description="Chichén Itzá, cenotes, sea turtles, snorkeling and more. Curated Riviera Maya tours and excursions with instant confirmation."
        path="/tours"
      />
      <Navbar language={language} onLanguageChange={setLanguage} />
      
      <ActivityHero
        title={t.title}
        subtitle={t.subtitle}
        backgroundImage={media("/tour-images/snorkeling-reef-hero.jpg")}
      />

      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4 space-y-12">
          {query && (
            <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
              <span>{language === "es" ? "Resultados para" : "Results for"} "{query}"</span>
              <button onClick={() => setSearchParams({})} className="underline underline-offset-2 hover:text-foreground transition-colors">
                {language === "es" ? "Quitar filtros" : "Clear filters"}
              </button>
            </div>
          )}
          {/* Packages Section */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">{t.packagesSection}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredPackages.map((pkg) => (
                <TourCard key={pkg.id} {...pkg} />
              ))}
            </div>
          </div>

          {/* Tours Section */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">{t.toursSection}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredTours.map((tour) => (
                <TourCard key={tour.id} {...tour} />
              ))}
            </div>
          </div>

          {/* Party Section */}
          {filteredParty.length > 0 && (
            <div id="party" className="scroll-mt-24">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">{t.partySection}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredParty.map((tour) => (
                  <TourCard key={tour.id} {...tour} />
                ))}
              </div>
            </div>
          )}

        </div>
      </section>

      <Footer language={language} />
    </div>
  );
}

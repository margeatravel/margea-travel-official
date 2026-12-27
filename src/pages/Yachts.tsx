import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { YachtCard } from "@/components/YachtCard";
import { useLanguage } from "@/components/LanguageToggle";
import { yachts } from "@/data/yachts-data";
import { ActivityHero } from "@/components/ActivityHero";
import { media } from "@/lib/media";
import { useSearchParams } from "react-router-dom";
import { TourCard } from "@/components/TourCard";
import { jetSkiCard } from "@/pages/Tours";

const translations = {
  en: {
    title: "Luxury Yacht Charter",
    subtitle: "Discover our exclusive fleet of yachts in Cancún and Riviera Maya",
    jetSkiTitle: "Wave Runners & Jet Skis",
    jetSkiSubtitle: "Drive your own jet ski in the Mexican Caribbean",
    notesTitle: "Good to know",
    notes: [
      "Extra passenger: $1,000 MXN per person, up to the yacht's maximum capacity.",
      "Special dates (Dec 24, Dec 31 and Jan 1): +$2,000 MXN.",
      "Pier tax: $200 MXN per person, not included in the yacht rate.",
      "Rates valid from December 1, 2026.",
    ],
  },
  es: {
    title: "Renta de Yates de Lujo",
    subtitle: "Descubre nuestra flota exclusiva de yates en Cancún y Riviera Maya",
    jetSkiTitle: "Wave Runners y Jet Skis",
    jetSkiSubtitle: "Maneja tu propio jet ski en el Caribe mexicano",
    notesTitle: "Información importante",
    notes: [
      "Pasajero extra: $1,000 MXN por persona, hasta la capacidad máxima del yate.",
      "Fechas especiales (24 dic, 31 dic y 1 ene): +$2,000 MXN.",
      "Impuesto de muelle: $200 MXN por persona, no incluido en la tarifa del yate.",
      "Tarifas vigentes desde el 1 de diciembre de 2026.",
    ],
  },
};

export default function Yachts() {
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const guests = Number(searchParams.get("guests")) || 0;
  const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const filteredYachts = yachts.filter(
    (y) =>
      (!query || norm(y.name).includes(norm(query)) || norm(y.model).includes(norm(query))) &&
      (!guests || y.maxCapacity >= guests)
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar language={language} onLanguageChange={setLanguage} />
      
      <ActivityHero
        title={t.title}
        subtitle={t.subtitle}
        backgroundImage={media("/yacht-images/yacht-hero.jpg")}
      />
      
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          {(query || guests > 0) && (
            <div className="flex flex-wrap items-center justify-center gap-3 mb-8 text-sm text-muted-foreground">
              <span>
                {language === "es" ? "Resultados" : "Results"}
                {query && ` "${query}"`}
                {guests > 0 && ` · ${guests} ${language === "es" ? "personas" : "people"}`}
              </span>
              <button onClick={() => setSearchParams({})} className="underline underline-offset-2 hover:text-foreground transition-colors">
                {language === "es" ? "Quitar filtros" : "Clear filters"}
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredYachts.map((yacht) => (
              <YachtCard
                key={yacht.id}
                id={yacht.id}
                name={yacht.name}
                model={yacht.model}
                marina={yacht.marina}
                size={yacht.size}
                capacity={yacht.capacity}
                maxCapacity={yacht.maxCapacity}
                image={yacht.image}
                pricing={yacht.pricing}
                currency={yacht.currency}
              />
            ))}
          </div>

          <div className="mt-12 max-w-3xl mx-auto rounded-lg bg-white border border-border p-6">
            <h2 className="text-lg font-bold mb-3">{t.notesTitle}</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {t.notes.map((note, i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden>•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          <div id="jet-skis" className="mt-16 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold mb-1">{t.jetSkiTitle}</h2>
            <p className="text-muted-foreground mb-6">{t.jetSkiSubtitle}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <TourCard {...jetSkiCard} />
            </div>
          </div>
        </div>
      </section>

      <Footer language={language} />
    </div>
  );
}

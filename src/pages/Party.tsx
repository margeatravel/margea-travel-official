import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TourCard } from "@/components/TourCard";
import { useLanguage } from "@/components/LanguageToggle";
import { ActivityHero } from "@/components/ActivityHero";
import { partyCards } from "@/pages/Tours";

const translations = {
  en: {
    title: "Party",
    subtitle: "The best nightlife in Cancún and Playa del Carmen",
    section: "Shows & Nightlife",
    note: "18+ only. Prices change by day of the week; you will see the exact price when you pick your date.",
  },
  es: {
    title: "Party",
    subtitle: "La mejor vida nocturna de Cancún y Playa del Carmen",
    section: "Shows y vida nocturna",
    note: "Solo mayores de 18. El precio cambia según el día de la semana; verás el precio exacto al elegir tu fecha.",
  },
};

export default function Party() {
  const { language, setLanguage } = useLanguage();
  const t = translations[language];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Party in Cancún & Playa del Carmen | Coco Bongo Tickets | Margea"
        description="Coco Bongo Cancún and Playa del Carmen tickets: Drink Pack, Regular, Premium, Gold Member, Royal Service and Front Row, with instant booking."
        path="/party"
      />
      <Navbar language={language} onLanguageChange={setLanguage} />

      <ActivityHero
        title={t.title}
        subtitle={t.subtitle}
        backgroundImage="/tour-images/coco-bongo/coco-bongo-fiesta-confeti.webp"
        backgroundImages={[
          "/tour-images/coco-bongo/coco-bongo-fiesta-confeti.webp",
          "/tour-images/coco-bongo/coco-bongo-show-escenario.webp",
          "/tour-images/coco-bongo/coco-bongo-playa-fachada.webp",
          "/tour-images/coco-bongo/coco-bongo-gold-member-fiesta.webp",
          "/tour-images/coco-bongo/coco-bongo-laser.webp",
        ]}
      />

      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">{t.section}</h2>
          <p className="text-sm text-muted-foreground mb-6">{t.note}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {partyCards.map((card) => (
              <TourCard key={card.id} {...card} />
            ))}
          </div>
        </div>
      </section>

      <Footer language={language} />
    </div>
  );
}

import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TourCard } from "@/components/TourCard";
import { useLanguage } from "@/components/LanguageToggle";
import { ActivityHero } from "@/components/ActivityHero";
import { parkCards } from "@/pages/Tours";

const translations = {
  en: {
    title: "Xcaret Parks",
    subtitle: "Xcaret, Xel-Há and Xoximilco: tickets with or without transportation",
    section: "Parks",
    note: "Price per person. Optional round-trip transportation from Cancún or Playa del Carmen.",
  },
  es: {
    title: "Parques Xcaret",
    subtitle: "Xcaret, Xel-Há y Xoximilco: entradas con o sin transporte",
    section: "Parques",
    note: "Precio por persona. Transporte redondo opcional desde Cancún o Playa del Carmen.",
  },
};

export default function XcaretParks() {
  const { language, setLanguage } = useLanguage();
  const t = translations[language];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Xcaret Parks Tickets: Xcaret, Xel-Há & Xoximilco | Margea"
        description="Xcaret, Xcaret Plus, Xel-Há All Inclusive and Xoximilco tickets, admission only or with round-trip transportation from Cancún or Playa del Carmen."
        path="/xcaret-parks"
      />
      <Navbar language={language} onLanguageChange={setLanguage} />

      <ActivityHero
        title={t.title}
        subtitle={t.subtitle}
        backgroundImage="/tour-images/xcaret/xcaret-caleta-vista-aerea.webp"
        backgroundImages={[
          "/tour-images/xcaret/xcaret-caleta-vista-aerea.webp",
          "/tour-images/xel-ha/xel-ha-caleta-vista-aerea.webp",
          "/tour-images/xoximilco/xoximilco-trajineras-noche.webp",
        ]}
      />

      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">{t.section}</h2>
          <p className="text-sm text-muted-foreground mb-6">{t.note}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {parkCards.map((card) => (
              <TourCard key={card.id} {...card} />
            ))}
          </div>
        </div>
      </section>

      <Footer language={language} />
    </div>
  );
}

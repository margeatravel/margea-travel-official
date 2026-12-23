import { useEffect } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { TourCard } from "@/components/TourCard";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { useLanguage } from "@/components/LanguageToggle";
import { inSeasonTourCards } from "@/pages/Tours";
import { getLegacyRedirect } from "@/lib/legacy-routes";
import { getWhatsAppUrl } from "@/lib/whatsapp";

const translations = {
  en: {
    title: "We couldn't find that page",
    subtitle: "Here is where most guests go next.",
    tours: "See all tours",
    stays: "See stays",
    popular: "Popular tours",
  },
  es: {
    title: "Esta página ya no está aquí",
    subtitle: "Esto es lo que más buscan nuestros huéspedes.",
    tours: "Ver tours",
    stays: "Ver hospedajes",
    popular: "Tours populares",
  },
};

const NotFound = () => {
  const { pathname } = useLocation();
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const redirect = getLegacyRedirect(pathname);

  useEffect(() => {
    if (!redirect) {
      console.error("404 Error: User attempted to access non-existent route:", pathname);
    }
  }, [pathname, redirect]);

  if (redirect) return <Navigate to={redirect} replace />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar language={language} onLanguageChange={setLanguage} forceOpaque />
      <main className="container mx-auto px-4 pt-28 pb-16">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">{t.title}</h1>
          <p className="text-muted-foreground mb-6">{t.subtitle}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Button asChild><Link to="/tours">{t.tours}</Link></Button>
            <Button asChild variant="outline"><Link to="/stays">{t.stays}</Link></Button>
            <Button asChild variant="outline">
              <a href={getWhatsAppUrl(language)} target="_blank" rel="noopener noreferrer" className="gap-2">
                <WhatsAppIcon size={18} />
                WhatsApp
              </a>
            </Button>
          </div>
        </div>
        <h2 className="text-2xl font-bold mb-4">{t.popular}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {inSeasonTourCards.slice(0, 3).map((tour) => (
            <TourCard key={tour.id} {...tour} />
          ))}
        </div>
      </main>
      <Footer language={language} />
    </div>
  );
};

export default NotFound;

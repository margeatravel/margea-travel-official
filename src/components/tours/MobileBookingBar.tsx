import { useEffect, useState, RefObject } from "react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { useLanguage } from "@/components/LanguageToggle";
import { getTourWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";

interface MobileBookingBarProps {
  tourTitle: string;
  fromPrice: number;
  currency: string;
  bookingRef: RefObject<HTMLDivElement>;
  /** Set when the price is per vehicle (wave runner, private boat), not per person */
  unit?: { per: string; perEs: string };
}

/** Phone/tablet only: keeps price, Reserve and WhatsApp visible until the booking form is on screen. */
export function MobileBookingBar({ tourTitle, fromPrice, currency, bookingRef, unit }: MobileBookingBarProps) {
  const { language } = useLanguage();
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const el = bookingRef.current;
    if (!el) return;
    // Stays hidden once the guest has reached (or passed) the form
    const observer = new IntersectionObserver(
      ([entry]) => setFormVisible(entry.isIntersecting || entry.boundingClientRect.top < 0),
      { rootMargin: "0px 0px -20% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [bookingRef]);

  if (formVisible) return null;

  return (
    <div
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-[rgba(29,40,57,0.12)] shadow-[0_-6px_24px_rgba(29,40,57,0.12)] px-4 pt-3 flex items-center gap-3"
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <div className="flex-1 min-w-0 font-inter leading-tight">
        <div className="text-[12px] text-[#6b7280]">{unit
            ? language === "es" ? `Desde, por ${unit.perEs}` : `From, per ${unit.per}`
            : language === "es" ? "Desde, por persona" : "From, per person"}</div>
        <div className="text-[19px] font-bold text-[#1d2839] whitespace-nowrap">
          ${fromPrice.toLocaleString("en-US")} <span className="text-[13px] font-medium">{currency}</span>
        </div>
      </div>
      <a
        href={getWhatsAppUrl(language, getTourWhatsAppMessage(language, tourTitle))}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Margea"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white"
      >
        <WhatsAppIcon size={24} />
      </a>
      <Button
        className="h-12 px-7 font-semibold"
        onClick={() => bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
      >
        {language === "es" ? "Reservar" : "Reserve"}
      </Button>
    </div>
  );
}

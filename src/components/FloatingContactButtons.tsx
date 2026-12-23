import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { useLanguage } from "@/components/LanguageToggle";
import { getWhatsAppUrl, getGenericWhatsAppMessage, getTransportWhatsAppMessage } from "@/lib/whatsapp";
import { useWhatsAppMessage } from "@/contexts/WhatsAppContext";

const PHONE_NUMBER = "+529982334867";
const TEL_URL = `tel:${PHONE_NUMBER}`;

export function FloatingContactButtons() {
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const { message } = useWhatsAppMessage();
  // Detail pages set the contextual message (tour/stay name). Otherwise
  // fall back to the transport quote on transportation pages and to the
  // generic greeting everywhere else.
  const fallback = pathname.startsWith("/activities/transportation")
    ? getTransportWhatsAppMessage(language)
    : getGenericWhatsAppMessage(language);
  const WHATSAPP_URL = getWhatsAppUrl(language, message ?? fallback);
  // Tour pages have their own price/WhatsApp bar on phones
  const isTourDetail = /^\/tours\/(?!booking-success)[^/]+/.test(pathname);
  // Hide while the visitor is typing in a form field so the buttons never cover it
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && (el.matches("input, textarea, select") || el.isContentEditable);
    const onIn = (e: FocusEvent) => { if (isField(e.target)) setTyping(true); };
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);
  return (
    <div className={`fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-40 flex-col-reverse gap-2 sm:gap-3 transition-opacity duration-200 ${typing ? "opacity-0 pointer-events-none" : "opacity-100"} ${isTourDetail ? "hidden lg:flex" : "flex"}`}>
      {/* WhatsApp Button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp Margea: +52 998 233 4867"
            className="flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-all duration-200 hover:scale-110 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:scale-100"
          >
            <WhatsAppIcon size={24} />
          </a>
        </TooltipTrigger>
        <TooltipContent side="left" className="bg-foreground text-background">
          WhatsApp
        </TooltipContent>
      </Tooltip>

      {/* Phone Button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <a
            href={TEL_URL}
            aria-label="Call Margea: +52 998 233 4867"
            className="flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all duration-200 hover:scale-110 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:scale-100"
          >
            <Phone className="h-5 w-5 sm:h-7 sm:w-7" />
          </a>
        </TooltipTrigger>
        <TooltipContent side="left" className="bg-foreground text-background">
          Call
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

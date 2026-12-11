import { Language } from "@/components/LanguageToggle";

const WHATSAPP_NUMBER = "5219982334867";

const WHATSAPP_MESSAGES: Record<Language, string> = {
  en: "Hi, I'm interested in Margea Travel.",
  es: "Hola, me interesa Margea Travel.",
};

const TRANSPORT_MESSAGES: Record<Language, string> = {
  en: "Hi, I'd like a quote for a transfer.",
  es: "Hola, quiero cotizar un traslado.",
};

export function getGenericWhatsAppMessage(language: Language = "en"): string {
  return WHATSAPP_MESSAGES[language];
}

export function getTransportWhatsAppMessage(language: Language = "en"): string {
  return TRANSPORT_MESSAGES[language];
}

export function getTourWhatsAppMessage(language: Language, tourTitle: string): string {
  return language === "es"
    ? `Hola, me interesa el tour ${tourTitle}`
    : `Hi, I'm interested in the ${tourTitle} tour`;
}

export function getStayWhatsAppMessage(language: Language, stayTitle: string): string {
  return language === "es"
    ? `Hola, me interesa ${stayTitle}`
    : `Hi, I'm interested in ${stayTitle}`;
}

export function getWhatsAppUrl(language: Language = "en", message?: string): string {
  const text = message ?? WHATSAPP_MESSAGES[language];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

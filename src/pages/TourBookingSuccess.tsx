import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/components/LanguageToggle";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CheckCircle, Calendar, Clock, Users, MapPin, MessageCircle, CalendarPlus, ArrowLeft, Loader2, Ticket, Mail,
} from "lucide-react";
import { format } from "date-fns";
import { es as esLocale } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { toursPricing } from "@/data/toursPricing";

interface BookedTour {
  title: string;
  variant: string;
  date: string;
  time: string;
  adults: number;
  children: number;
}

interface Booking {
  paid: boolean;
  total: number;
  currency: string;
  items: BookedTour[];
}

const pricingFor = (title: string) => toursPricing.find((t) => t.title === title);

/** "1:00 PM" or "13:00" -> [13, 0]; null when there is no clear time */
function parseTime(time: string): [number, number] | null {
  const m = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return null;
  const hour = m[3] ? (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0) : Number(m[1]);
  return [hour, Number(m[2])];
}

export default function TourBookingSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();
  const es = language === "es";
  const sessionId = searchParams.get("session_id");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(!!sessionId);

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    supabase.functions
      .invoke("get-tour-booking", { body: { sessionId } })
      .then(({ data, error }) => {
        if (active && !error && Array.isArray(data?.items)) setBooking(data as Booking);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  const paid = !!booking?.paid;
  const reference = sessionId ? sessionId.slice(-8).toUpperCase() : "";
  // Tours where guests go straight to the provider need no pick-up details
  const needsPickup = !booking || booking.items.some((i) => !pricingFor(i.title)?.meetingPoint);

  const dateLabel = (date: string) => {
    const d = new Date(`${date}T00:00:00`);
    if (isNaN(d.getTime())) return date;
    return es ? format(d, "d 'de' MMMM yyyy", { locale: esLocale }) : format(d, "MMM d, yyyy");
  };

  const groupLabel = (i: BookedTour) => {
    const unit = pricingFor(i.title)?.unit;
    if (unit) return `${i.adults} ${es ? (i.adults === 1 ? unit.oneEs : unit.manyEs) : i.adults === 1 ? unit.one : unit.many}`;
    const adults = es ? `${i.adults} adulto${i.adults === 1 ? "" : "s"}` : `${i.adults} adult${i.adults === 1 ? "" : "s"}`;
    const kids = es ? `${i.children} menor${i.children === 1 ? "" : "es"}` : `${i.children} child${i.children === 1 ? "" : "ren"}`;
    return [i.adults > 0 && adults, i.children > 0 && kids].filter(Boolean).join(", ");
  };

  const whatsappUrl = () => {
    const tours = booking?.items.map((i) => `${i.title} (${i.date}, ${i.time})`).join("; ");
    const intro = es ? "Hola, acabo de reservar" : "Hi, I just booked";
    const what = tours || (es ? "un tour" : "a tour");
    const ref = reference ? ` ${es ? "Referencia" : "Reference"}: #${reference}.` : "";
    const ask = needsPickup ? (es ? " Mi hotel es: " : " My hotel is: ") : "";
    return getWhatsAppUrl(language, `${intro}: ${what}.${ref}${ask}`);
  };

  const calendarUrl = (i: BookedTour) => {
    const time = parseTime(i.time);
    const day = i.date.replace(/-/g, "");
    if (!time || !/^\d{8}$/.test(day)) return null;
    const pricing = pricingFor(i.title);
    // Puerto Maya: 1 h wave runner, 3 h jungle tour. Other tours vary, so only the start is marked
    const hours = pricing?.meetingPoint && !pricing.unit ? 3 : 1;
    const at = (h: number) => `${day}T${String(Math.min(h, 23)).padStart(2, "0")}${String(time[1]).padStart(2, "0")}00`;
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${i.title}${i.variant && i.variant !== "Standard" ? ` - ${i.variant}` : ""}`,
      dates: `${at(time[0])}/${at(time[0] + hours)}`,
      ctz: "America/Cancun",
      details: `Margea Travel · #${reference} · ${groupLabel(i)}`,
      ...(pricing?.meetingPoint ? { location: pricing.meetingPoint } : {}),
    });
    return `https://calendar.google.com/calendar/render?${params}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar language={language} onLanguageChange={setLanguage} forceOpaque />
        <main className="flex-1 min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">{es ? "Cargando tu reserva..." : "Loading your booking details..."}</p>
          </div>
        </main>
        <Footer language={language} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-primary/5 to-background">
      <Navbar language={language} onLanguageChange={setLanguage} forceOpaque />

      <main className="flex-1 container mx-auto px-4 pt-28 pb-12">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              {paid ? <CheckCircle className="w-12 h-12 text-primary" /> : <Mail className="w-10 h-10 text-primary" />}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2">
              {paid
                ? es ? "¡Pago recibido!" : "Payment received!"
                : booking
                  ? es ? "Estamos procesando tu pago" : "Your payment is being processed"
                  : es ? "No pudimos mostrar tu reserva" : "We couldn't show your booking"}
            </h1>
            <p className="text-muted-foreground">
              {paid
                ? es ? "Te enviamos la confirmación por correo." : "We sent the confirmation to your email."
                : es
                  ? "Si ya pagaste, la confirmación te llega por correo. Escríbenos si no la ves."
                  : "If you already paid, the confirmation will reach you by email. Message us if you don't see it."}
            </p>
          </div>

          {booking && (
            <Card className="relative overflow-hidden border-2 border-dashed border-primary/30 bg-card mb-6">
              <div className="px-6 py-4 bg-muted/50 border-b border-dashed border-primary/20">
                <div className="flex items-center gap-2 mb-1">
                  <Ticket className="w-5 h-5 text-primary" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {es ? "Tu reserva" : "Your booking"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {es ? "Referencia" : "Reference"}: #{reference}
                </p>
              </div>

              <div className="px-6 py-5 space-y-5">
                {booking.items.map((i, n) => {
                  const meetingPoint = pricingFor(i.title)?.meetingPoint;
                  const payOnSite = pricingFor(i.title)?.payOnSite?.[es ? "es" : "en"];
                  const calendar = calendarUrl(i);
                  return (
                    <div key={n} className="space-y-3">
                      <div>
                        <h3 className="font-bold text-lg">{i.title}</h3>
                        {i.variant && i.variant !== "Standard" && (
                          <p className="text-sm text-muted-foreground">{i.variant}</p>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{dateLabel(i.date)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span>{i.time}</span>
                        </div>
                        <div className="flex items-center gap-2 col-span-2">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span>{groupLabel(i)}</span>
                        </div>
                        {meetingPoint && (
                          <div className="flex items-start gap-2 col-span-2">
                            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
                            <span>
                              {meetingPoint}.{" "}
                              {es
                                ? "No incluye transporte: llega 20 minutos antes."
                                : "Transportation is not included: arrive 20 minutes early."}
                            </span>
                          </div>
                        )}
                      </div>
                      {payOnSite && (
                        <div className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900">
                          <p className="font-semibold">{es ? "Se paga al llegar" : "Paid on arrival"}</p>
                          {payOnSite.map((item) => <p key={item}>{item}</p>)}
                        </div>
                      )}
                      {calendar && (
                        <Button asChild variant="outline" size="sm" className="gap-2">
                          <a href={calendar} target="_blank" rel="noopener noreferrer">
                            <CalendarPlus className="w-4 h-4" />
                            {es ? "Agregar al calendario" : "Add to calendar"}
                          </a>
                        </Button>
                      )}
                    </div>
                  );
                })}
                <div className="pt-4 border-t border-dashed border-primary/20 flex justify-between items-center">
                  <span className="font-semibold">{paid ? (es ? "Total pagado" : "Total paid") : "Total"}</span>
                  <span className="text-xl font-bold text-primary">
                    ${booking.total.toLocaleString("en-US", { minimumFractionDigits: 2 })} {booking.currency}
                  </span>
                </div>
              </div>
            </Card>
          )}

          <div className="space-y-3">
            <Button asChild className="w-full h-12 gap-2" size="lg">
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-5 h-5" />
                {booking && needsPickup
                  ? es ? "Envíanos tu hotel por WhatsApp" : "Send us your hotel on WhatsApp"
                  : es ? "Escríbenos por WhatsApp" : "Message us on WhatsApp"}
              </a>
            </Button>
            <Button onClick={() => navigate("/tours")} variant="ghost" className="w-full gap-2">
              <ArrowLeft className="w-4 h-4" />
              {es ? "Ver más tours" : "Browse more tours"}
            </Button>
          </div>
        </div>
      </main>

      <Footer language={language} />
    </div>
  );
}

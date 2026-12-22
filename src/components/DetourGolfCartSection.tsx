import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Clock, Users, Zap, MapPin, MessageCircle, CreditCard, Minus, Plus, CheckCircle2, Loader2 } from "lucide-react";
import { registerClient } from "@/lib/register-client";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/**
 * Detour Golf Cart Hire — Tulum (Santiago, 18 Dec 2026).
 * Simple checkout like everything else: pick date/duration/extras, pay the
 * total right here with Stripe (create-detour-checkout recalculates the
 * season price on the server). Refundable deposit is paid on delivery,
 * never charged online. WhatsApp is only a secondary option.
 */
export const DETOUR_CHARGE_MODE: "full" = "full";

type Language = "en" | "es";
type Season = "low" | "medium" | "high";
type Mode = "sixHours" | "day";

// Public prices MXN (provider price list, 18 Dec 2026). Server recalculates.
const PRICES: Record<Season, { day: number; sixHours: number; depositDay: number; depositSixHours: number }> = {
  low: { day: 1000, sixHours: 600, depositDay: 1500, depositSixHours: 1500 },
  medium: { day: 2000, sixHours: 1000, depositDay: 1500, depositSixHours: 500 },
  high: { day: 3000, sixHours: 1500, depositDay: 1500, depositSixHours: 1500 },
};
const EXTRAS = { defensePerDay: 300, additionalDriverPerDay: 200, hotelDropoff: 500, under21: 200 };

const STORAGE = "https://qikiiopqmiwsedpvxjqx.supabase.co/storage/v1/object/public/site-images/detour";
const PHOTOS = [
  `${STORAGE}/detour-four-perfil.png`,
  `${STORAGE}/detour-four-en-selva.jpg`,
  `${STORAGE}/renta-1.jpg`,
  `${STORAGE}/costos-2.jpg`,
  `${STORAGE}/tres-dias-2.jpg`,
  `${STORAGE}/aeropuerto-2.jpg`,
  `${STORAGE}/tres-dias-1.jpg`,
  `${STORAGE}/carrito-o-coche-2-v2.jpg`,
];

const isHighSeason = (dateStr: string) => {
  if (!dateStr) return false;
  const [, m, d] = dateStr.split("-").map(Number);
  return (m === 12 && d >= 20) || (m === 1 && d <= 10);
};

const money = (n: number) => `$${n.toLocaleString("es-MX")} MXN`;
const today = () => new Date().toLocaleDateString("en-CA"); // yyyy-MM-dd local

const translations = {
  en: {
    title: "Golf carts in Tulum",
    subtitle: "Detour Four — 100% electric, 4 seats, delivered to your hotel anywhere in Tulum. Book and pay online in one step.",
    from: "from",
    perDay: "/ day",
    features: [
      "100% electric, up to 80 km per charge, all-terrain tires, premium seats",
      "Delivery and pickup at your hotel in Tulum (town, hotel zone, Aldea Zamá, La Veleta, Región 15 / cenotes)",
      "Hours: 08:00–20:00 every day",
      "90/10 full-coverage insurance included",
      "Driver 21+ (under-21 fee $200 MXN)",
    ],
    bookTitle: "Book your golf cart",
    sixHours: "6 hours",
    perDayBtn: "Per day",
    date: "Date",
    days: "Days",
    season: "Season",
    seasons: { low: "Low", medium: "Medium", high: "High" },
    highNote: "High season Dec 20 – Jan 10 applies on this date.",
    extrasTitle: "Extras (optional)",
    extraDefense: "Defense insurance",
    extraDriver: "Additional driver",
    extraDropoff: "Hotel drop-off",
    extraUnder21: "Driver under 21",
    perDayShort: "/day",
    name: "Full name",
    email: "Email",
    phone: "Phone / WhatsApp",
    total: "Total to pay now",
    depositOnDelivery: "Refundable deposit on delivery (not charged online)",
    ctaPay: "Pay with Stripe",
    processing: "Processing...",
    orWhatsApp: "or ask us on WhatsApp",
    fillError: "Please fill in date, name, email and phone",
    checkoutError: "Failed to initiate payment",
    confirming: "Confirming your payment...",
    paidTitle: "Payment received!",
    paidText: "We are confirming availability and will email you within 24 hours with the final confirmation. If no cart is available, your payment is refunded in full.",
    reference: "Booking reference",
    paidNow: "Paid online",
    confirmError: "We could not confirm automatically. Please contact us with your payment receipt.",
    waIntro: "Hi Margea, I want to rent a Detour golf cart in Tulum:",
  },
  es: {
    title: "Carritos de golf en Tulum",
    subtitle: "Detour Four — 100% eléctrico, 4 asientos, con entrega en tu hotel en todo Tulum. Reserva y paga en línea en un solo paso.",
    from: "desde",
    perDay: "/ día",
    features: [
      "100% eléctrico, hasta 80 km por carga, llantas todoterreno, asientos premium",
      "Entrega y recogida en tu hotel en Tulum (pueblo, zona hotelera, Aldea Zamá, La Veleta, Región 15 / cenotes)",
      "Horario: 08:00–20:00 todos los días",
      "Seguro de cobertura amplia 90/10 incluido",
      "Conductor mayor de 21 años (cargo por menor de 21: $200 MXN)",
    ],
    bookTitle: "Reserva tu carrito",
    sixHours: "6 horas",
    perDayBtn: "Por día",
    date: "Fecha",
    days: "Días",
    season: "Temporada",
    seasons: { low: "Baja", medium: "Media", high: "Alta" },
    highNote: "En esta fecha aplica temporada alta (20 dic – 10 ene).",
    extrasTitle: "Extras (opcionales)",
    extraDefense: "Seguro de defensa",
    extraDriver: "Conductor adicional",
    extraDropoff: "Drop-off en hotel",
    extraUnder21: "Conductor menor de 21",
    perDayShort: "/día",
    name: "Nombre completo",
    email: "Correo electrónico",
    phone: "Teléfono / WhatsApp",
    total: "Total a pagar ahora",
    depositOnDelivery: "Depósito reembolsable a la entrega (no se cobra en línea)",
    ctaPay: "Pagar con Stripe",
    processing: "Procesando...",
    orWhatsApp: "o pregúntanos por WhatsApp",
    fillError: "Completa fecha, nombre, correo electrónico y teléfono",
    checkoutError: "No se pudo iniciar el pago",
    confirming: "Confirmando tu pago...",
    paidTitle: "¡Pago recibido!",
    paidText: "Estamos confirmando la disponibilidad y te escribiremos en menos de 24 horas con la confirmación final. Si no hubiera carrito, se te reembolsa el pago completo.",
    reference: "Número de referencia",
    paidNow: "Pagado en línea",
    confirmError: "No pudimos confirmar automáticamente. Contáctanos con tu comprobante de pago.",
    waIntro: "Hola Margea, quiero rentar un carrito de golf Detour en Tulum:",
  },
};

export function DetourGolfCartSection({ language }: { language: Language }) {
  const t = translations[language];
  const [mode, setMode] = useState<Mode>("day");
  const [date, setDate] = useState(today());
  const [days, setDays] = useState(1);
  const [seasonChoice, setSeasonChoice] = useState<"low" | "medium">("low");
  const [defense, setDefense] = useState(false);
  const [additionalDriver, setAdditionalDriver] = useState(false);
  const [hotelDropoff, setHotelDropoff] = useState(false);
  const [under21, setUnder21] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState<null | {
    confirmationNumber: string; date: string; mode: string; days: number;
    totalMxn: number; paidMxn: number; securityDepositMxn: number | null;
  }>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmFailed, setConfirmFailed] = useState(false);
  const confirmStarted = useRef(false);

  // Return from Stripe (?detour=success&session_id=...): record the booking
  // and trigger confirmation emails. Idempotent on the server.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("detour") !== "success" || !sessionId || confirmStarted.current) return;
    confirmStarted.current = true;
    setConfirming(true);
    supabase.functions
      .invoke("confirm-detour-payment", { body: { sessionId } })
      .then(({ data, error }) => {
        if (error || data?.error || !data?.confirmationNumber) {
          setConfirmFailed(true);
          return;
        }
        setConfirmation(data);
      })
      .catch(() => setConfirmFailed(true))
      .finally(() => setConfirming(false));
  }, []);

  const high = isHighSeason(date);
  const season: Season = high ? "high" : seasonChoice;
  const rentalDays = mode === "day" ? Math.max(1, days) : 1;
  const p = PRICES[season];

  const { total, deposit } = useMemo(() => {
    const base = mode === "day" ? p.day * rentalDays : p.sixHours;
    const extrasTotal =
      (defense ? EXTRAS.defensePerDay * rentalDays : 0) +
      (additionalDriver ? EXTRAS.additionalDriverPerDay * rentalDays : 0) +
      (hotelDropoff ? EXTRAS.hotelDropoff : 0) +
      (under21 ? EXTRAS.under21 : 0);
    return {
      total: base + extrasTotal,
      deposit: mode === "day" ? p.depositDay : p.depositSixHours,
    };
  }, [p, mode, rentalDays, defense, additionalDriver, hotelDropoff, under21]);

  const handlePay = async () => {
    if (!date || !name.trim() || !email.trim() || phone.replace(/\D/g, "").length < 7) {
      toast.error(t.fillError);
      return;
    }
    setLoading(true);
    try {
      registerClient("golf-cart", { nombre: name, email, telefono: phone, detalle: date });

      const { data, error } = await supabase.functions.invoke("create-detour-checkout", {
        body: {
          mode, date, days: rentalDays, season,
          extras: { defense, additionalDriver, hotelDropoff, under21 },
          driverName: name.trim(), driverEmail: email.trim(),
          driverPhone: phone.trim(), language,
        },
      });
      if (error || data?.error || !data?.url) {
        toast.error(data?.error || error?.message || t.checkoutError);
        setLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      toast.error(t.checkoutError);
      setLoading(false);
    }
  };

  const handleWhatsApp = () => {
    const lines = [
      t.waIntro,
      `${mode === "day" ? `${rentalDays} ${t.days.toLowerCase()}` : t.sixHours} · ${t.date}: ${date} · ${t.season}: ${t.seasons[season]}`,
      defense ? `+ ${t.extraDefense}` : "",
      additionalDriver ? `+ ${t.extraDriver}` : "",
      hotelDropoff ? `+ ${t.extraDropoff}` : "",
      under21 ? `+ ${t.extraUnder21}` : "",
      `${t.total}: ${money(total)}`,
      name ? `${t.name}: ${name}` : "",
    ].filter(Boolean);
    window.open(
      `https://wa.me/529982334867?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const icons = [Zap, MapPin, Clock, ShieldCheck, Users];
  const extraRows = [
    { label: t.extraDefense, price: `+$${EXTRAS.defensePerDay}${t.perDayShort}`, value: defense, set: setDefense },
    { label: t.extraDriver, price: `+$${EXTRAS.additionalDriverPerDay}${t.perDayShort}`, value: additionalDriver, set: setAdditionalDriver },
    { label: t.extraDropoff, price: `+$${EXTRAS.hotelDropoff}`, value: hotelDropoff, set: setHotelDropoff },
    { label: t.extraUnder21, price: `+$${EXTRAS.under21}`, value: under21, set: setUnder21 },
  ];

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2 text-center">{t.title}</h2>
          <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{t.subtitle}</p>

          {(confirming || confirmation || confirmFailed) && (
            <div className="max-w-2xl mx-auto mb-10 rounded-xl border border-border p-5 text-center bg-background">
              {confirming ? (
                <p className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin" /> {t.confirming}
                </p>
              ) : confirmation ? (
                <>
                  <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-2" />
                  <h3 className="font-bold text-xl">{t.paidTitle}</h3>
                  <p className="text-muted-foreground mt-1">{t.paidText}</p>
                  <p className="mt-3 text-sm text-muted-foreground">{t.reference}</p>
                  <p className="text-2xl font-bold text-primary">{confirmation.confirmationNumber}</p>
                  <p className="mt-2 text-sm">
                    {confirmation.date} · {confirmation.mode === "day" ? `${confirmation.days} ${t.days.toLowerCase()}` : t.sixHours}
                    {" · "}{t.paidNow}: <strong>{money(confirmation.paidMxn)}</strong>
                    {confirmation.securityDepositMxn ? <> · {t.depositOnDelivery}: {money(confirmation.securityDepositMxn)}</> : null}
                  </p>
                </>
              ) : (
                <p className="text-destructive">{t.confirmError}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {PHOTOS.map((src, i) => (
                  <img
                    key={src}
                    src={src}
                    alt={`Detour Four golf cart in Tulum ${i + 1}`}
                    className="w-full aspect-[4/3] rounded-xl border border-border object-cover"
                    loading="lazy"
                  />
                ))}
              </div>
              <p className="mt-4 text-lg">
                {t.from} <strong className="text-primary text-2xl">{money(PRICES.low.day)}</strong>
                <span className="text-muted-foreground"> {t.perDay}</span>
              </p>
              <ul className="mt-4 space-y-2 text-muted-foreground">
                {t.features.map((f, i) => {
                  const Icon = icons[i] || ShieldCheck;
                  return (
                    <li key={i} className="flex items-start gap-2">
                      <Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Simple checkout: choose, see total, pay */}
            <div className="border border-border rounded-xl p-5 space-y-4 bg-background lg:sticky lg:top-24">
              <h3 className="font-bold text-lg">{t.bookTitle}</h3>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={mode === "sixHours" ? "default" : "outline"}
                  className="h-auto py-2 flex flex-col"
                  onClick={() => setMode("sixHours")}
                >
                  <span>{t.sixHours}</span>
                  <span className="text-xs opacity-80">{money(p.sixHours)}</span>
                </Button>
                <Button
                  variant={mode === "day" ? "default" : "outline"}
                  className="h-auto py-2 flex flex-col"
                  onClick={() => setMode("day")}
                >
                  <span>{t.perDayBtn}</span>
                  <span className="text-xs opacity-80">{money(p.day)}{t.perDayShort}</span>
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="detour-date">{t.date}</Label>
                  <Input
                    id="detour-date" type="date" min={today()} value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                {mode === "day" && (
                  <div>
                    <Label>{t.days}</Label>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button" variant="outline" size="icon" aria-label="-"
                        onClick={() => setDays(Math.max(1, days - 1))}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-semibold">{days}</span>
                      <Button
                        type="button" variant="outline" size="icon" aria-label="+"
                        onClick={() => setDays(Math.min(60, days + 1))}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {high ? (
                <p className="text-sm rounded-lg bg-muted/40 px-3 py-2">
                  {t.season}: <strong>{t.seasons.high}</strong> — {t.highNote}
                </p>
              ) : (
                <div>
                  <Label>{t.season}</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {(["low", "medium"] as const).map((s) => (
                      <Button
                        key={s}
                        variant={seasonChoice === s ? "default" : "outline"}
                        className="h-auto py-2 flex flex-col"
                        onClick={() => setSeasonChoice(s)}
                      >
                        <span>{t.seasons[s]}</span>
                        <span className="text-xs opacity-80">
                          {money(mode === "day" ? PRICES[s].day : PRICES[s].sixHours)}
                          {mode === "day" ? t.perDayShort : ""}
                        </span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <Label>{t.extrasTitle}</Label>
                <div className="mt-1 divide-y divide-border rounded-lg border border-border">
                  {extraRows.map((x) => (
                    <label key={x.label} className="flex items-center gap-3 px-3 py-2.5 cursor-pointer text-sm">
                      <input
                        type="checkbox" checked={x.value}
                        onChange={(e) => x.set(e.target.checked)}
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="flex-1">{x.label}</span>
                      <span className="text-muted-foreground">{x.price} MXN</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="detour-name">{t.name}</Label>
                  <Input id="detour-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="detour-email">{t.email}</Label>
                    <Input id="detour-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                  </div>
                  <div>
                    <Label htmlFor="detour-phone">{t.phone}</Label>
                    <Input id="detour-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-muted/30 space-y-1 text-sm">
                <div className="flex justify-between font-bold text-base">
                  <span>{t.total}</span>
                  <span>{money(total)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>{t.depositOnDelivery}</span>
                  <span>{money(deposit)}</span>
                </div>
              </div>

              <Button className="w-full" size="lg" onClick={handlePay} disabled={loading}>
                <CreditCard className="w-5 h-5 mr-2" />
                {loading ? t.processing : `${t.ctaPay} · ${money(total)}`}
              </Button>
              <button
                type="button" onClick={handleWhatsApp}
                className="w-full text-center text-sm text-muted-foreground hover:text-foreground underline underline-offset-4"
              >
                <MessageCircle className="w-4 h-4 inline mr-1 -mt-0.5" />
                {t.orWhatsApp}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

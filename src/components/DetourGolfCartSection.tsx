import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Clock, Users, Zap, MapPin, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/**
 * Detour Golf Cart Hire — Tulum (Santiago, 18 Dec 2026).
 * Public prices on Margea Travel. Own Stripe checkout (create-detour-checkout)
 * with season pricing calculated on the server.
 *
 * CHARGE MODE PENDING Santiago's decision: "full" (total rental) or
 * "deposit50" (50% advance). While "pending", no online charge is published:
 * the CTA sends the request by WhatsApp with the full summary. To enable
 * checkout: set DETOUR_CHARGE_MODE here AND the DETOUR_CHARGE_MODE secret in
 * Supabase (same value), then deploy create-detour-checkout.
 */
export const DETOUR_CHARGE_MODE: "pending" | "full" | "deposit50" = "pending";

type Language = "en" | "es";
type Season = "low" | "medium" | "high";
type Mode = "day" | "sixHours";

// Public prices MXN (provider price list, 18 Dec 2026). Server recalculates.
const PRICES: Record<Season, { day: number; sixHours: number; depositDay: number; depositSixHours: number }> = {
  low: { day: 1000, sixHours: 600, depositDay: 1500, depositSixHours: 1500 },
  medium: { day: 2000, sixHours: 1000, depositDay: 1500, depositSixHours: 500 },
  high: { day: 3000, sixHours: 1500, depositDay: 1500, depositSixHours: 1500 },
};
const EXTRAS = { defensePerDay: 300, additionalDriverPerDay: 200, hotelDropoff: 500, under21: 200 };

const isHighSeason = (dateStr: string) => {
  if (!dateStr) return false;
  const [, m, d] = dateStr.split("-").map(Number);
  return (m === 12 && d >= 20) || (m === 1 && d <= 10);
};

const money = (n: number) => `$${n.toLocaleString("es-MX")} MXN`;

const translations = {
  en: {
    title: "Golf carts in Tulum",
    subtitle: "Detour Four — 100% electric, 4 seats, delivered to your hotel anywhere in Tulum.",
    from: "from",
    perDay: "/ day",
    features: [
      "100% electric, up to 80 km per charge, all-terrain tires, premium seats",
      "Delivery and pickup at your hotel in Tulum (town, hotel zone, Aldea Zamá, La Veleta, Región 15 / cenotes)",
      "Hours: 08:00–20:00 every day",
      "90/10 full-coverage insurance included",
      "Driver 21+ (under-21 fee $200 MXN)",
    ],
    tableHead: ["Season", "Per day", "6 hours", "Deposit (day)", "Deposit (6 hours)"],
    seasons: { low: "Low", medium: "Medium", high: "High (Dec 20 – Jan 10)" },
    extrasTitle: "Optional extras",
    extras: [
      "Defense insurance: $300 MXN/day",
      "Additional driver: $200 MXN/day",
      "Hotel drop-off: $500 MXN",
      "Under-21 driver fee: $200 MXN",
    ],
    depositNote: "Refundable security deposit is paid on delivery; it is not charged online.",
    modeDay: "Per day",
    modeSix: "6 hours",
    date: "Date",
    days: "Days",
    season: "Season",
    seasonNote: "High season (Dec 20 – Jan 10) applies automatically by date. For other dates choose low or medium; we confirm the season and availability before charging.",
    extraDefense: "Defense insurance ($300/day)",
    extraDriver: "Additional driver ($200/day)",
    extraDropoff: "Hotel drop-off ($500)",
    extraUnder21: "Driver under 21 ($200)",
    name: "Full name",
    email: "Email",
    phone: "Phone / WhatsApp",
    hotel: "Hotel / delivery address in Tulum",
    total: "Rental total",
    depositOnDelivery: "Refundable deposit on delivery",
    ctaWhatsApp: "Request by WhatsApp",
    ctaPayFull: "Book — pay total",
    ctaPayDeposit: "Book — pay 50% advance",
    processing: "Processing...",
    fillError: "Please fill in date, name and email",
    checkoutError: "Failed to initiate payment",
    waIntro: "Hi Margea, I want to rent a Detour golf cart in Tulum:",
  },
  es: {
    title: "Carritos de golf en Tulum",
    subtitle: "Detour Four — 100% eléctrico, 4 asientos, con entrega en tu hotel en todo Tulum.",
    from: "desde",
    perDay: "/ día",
    features: [
      "100% eléctrico, hasta 80 km por carga, llantas todoterreno, asientos premium",
      "Entrega y recogida en tu hotel en Tulum (pueblo, zona hotelera, Aldea Zamá, La Veleta, Región 15 / cenotes)",
      "Horario: 08:00–20:00 todos los días",
      "Seguro de cobertura amplia 90/10 incluido",
      "Conductor mayor de 21 años (cargo por menor de 21: $200 MXN)",
    ],
    tableHead: ["Temporada", "Por día", "6 horas", "Depósito (día)", "Depósito (6 horas)"],
    seasons: { low: "Baja", medium: "Media", high: "Alta (20 dic – 10 ene)" },
    extrasTitle: "Extras opcionales",
    extras: [
      "Seguro de defensa: $300 MXN/día",
      "Conductor adicional: $200 MXN/día",
      "Drop-off en hotel: $500 MXN",
      "Cargo por conductor menor de 21: $200 MXN",
    ],
    depositNote: "El depósito en garantía reembolsable se cubre a la entrega; no se cobra en línea.",
    modeDay: "Por día",
    modeSix: "6 horas",
    date: "Fecha",
    days: "Días",
    season: "Temporada",
    seasonNote: "La temporada alta (20 dic – 10 ene) aplica automáticamente según la fecha. Para otras fechas elige baja o media; confirmamos temporada y disponibilidad antes de cobrar.",
    extraDefense: "Seguro de defensa ($300/día)",
    extraDriver: "Conductor adicional ($200/día)",
    extraDropoff: "Drop-off en hotel ($500)",
    extraUnder21: "Conductor menor de 21 ($200)",
    name: "Nombre completo",
    email: "Correo electrónico",
    phone: "Teléfono / WhatsApp",
    hotel: "Hotel / dirección de entrega en Tulum",
    total: "Total de la renta",
    depositOnDelivery: "Depósito reembolsable a la entrega",
    ctaWhatsApp: "Solicitar por WhatsApp",
    ctaPayFull: "Reservar — pagar total",
    ctaPayDeposit: "Reservar — pagar anticipo del 50%",
    processing: "Procesando...",
    fillError: "Completa fecha, nombre y correo electrónico",
    checkoutError: "No se pudo iniciar el pago",
    waIntro: "Hola Margea, quiero rentar un carrito de golf Detour en Tulum:",
  },
};

export function DetourGolfCartSection({ language }: { language: Language }) {
  const t = translations[language];
  const [mode, setMode] = useState<Mode>("day");
  const [date, setDate] = useState("");
  const [days, setDays] = useState(1);
  const [seasonChoice, setSeasonChoice] = useState<Season>("low");
  const [defense, setDefense] = useState(false);
  const [additionalDriver, setAdditionalDriver] = useState(false);
  const [hotelDropoff, setHotelDropoff] = useState(false);
  const [under21, setUnder21] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [hotel, setHotel] = useState("");
  const [loading, setLoading] = useState(false);

  const season: Season = isHighSeason(date) ? "high" : seasonChoice === "high" ? "low" : seasonChoice;
  const rentalDays = mode === "day" ? Math.max(1, days) : 1;

  const { total, deposit } = useMemo(() => {
    const p = PRICES[season];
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
  }, [season, mode, rentalDays, defense, additionalDriver, hotelDropoff, under21]);

  const summaryLines = () => [
    t.waIntro,
    `${mode === "day" ? `${rentalDays} ${t.days.toLowerCase()}` : t.modeSix} · ${t.date}: ${date || "-"} · ${t.season}: ${t.seasons[season]}`,
    defense ? `+ ${t.extraDefense}` : "",
    additionalDriver ? `+ ${t.extraDriver}` : "",
    hotelDropoff ? `+ ${t.extraDropoff}` : "",
    under21 ? `+ ${t.extraUnder21}` : "",
    `${t.total}: ${money(total)} · ${t.depositOnDelivery}: ${money(deposit)}`,
    hotel ? `${t.hotel}: ${hotel}` : "",
    name ? `${t.name}: ${name}` : "",
  ].filter(Boolean);

  const handleSubmit = async () => {
    if (DETOUR_CHARGE_MODE === "pending") {
      const text = encodeURIComponent(summaryLines().join("\n"));
      window.open(`https://wa.me/529982334867?text=${text}`, "_blank", "noopener,noreferrer");
      return;
    }
    if (!date || !name.trim() || !email.trim()) {
      toast.error(t.fillError);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-detour-checkout", {
        body: {
          mode, date, days: rentalDays, season,
          extras: { defense, additionalDriver, hotelDropoff, under21 },
          driverName: name.trim(), driverEmail: email.trim(),
          driverPhone: phone.trim(), hotel: hotel.trim(), language,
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

  const icons = [Zap, MapPin, Clock, ShieldCheck, Users];

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2 text-center">{t.title}</h2>
          <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{t.subtitle}</p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {[
                  "https://qikiiopqmiwsedpvxjqx.supabase.co/storage/v1/object/public/site-images/detour/detour-four-perfil.png",
                  "https://qikiiopqmiwsedpvxjqx.supabase.co/storage/v1/object/public/site-images/detour/detour-four-en-selva.jpg",
                  "https://www.detour.com.mx/detour/img/blog/renta-1.jpg",
                  "https://www.detour.com.mx/detour/img/blog/costos-2.jpg",
                  "https://www.detour.com.mx/detour/img/blog/tres-dias-2.jpg",
                  "https://www.detour.com.mx/detour/img/blog/aeropuerto-2.jpg",
                  "https://www.detour.com.mx/detour/img/blog/tres-dias-1.jpg",
                  "https://detour.com.mx/detour/img/blog/carrito-o-coche-2-v2.jpg",
                ].map((src, i) => (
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

              <div className="overflow-x-auto mt-6">
                <table className="w-full text-sm border border-border rounded-lg">
                  <thead>
                    <tr className="bg-muted/40 text-left">
                      {t.tableHead.map((h) => (
                        <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(Object.keys(PRICES) as Season[]).map((s) => (
                      <tr key={s} className="border-t border-border">
                        <td className="px-3 py-2">{t.seasons[s]}</td>
                        <td className="px-3 py-2">{money(PRICES[s].day)}</td>
                        <td className="px-3 py-2">{money(PRICES[s].sixHours)}</td>
                        <td className="px-3 py-2">{money(PRICES[s].depositDay)}</td>
                        <td className="px-3 py-2">{money(PRICES[s].depositSixHours)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="font-semibold mt-6 mb-2">{t.extrasTitle}</h3>
              <ul className="space-y-1 text-muted-foreground text-sm">
                {t.extras.map((e) => (
                  <li key={e}>• {e}</li>
                ))}
              </ul>
              <p className="text-sm text-muted-foreground mt-3">{t.depositNote}</p>
            </div>

            {/* Selector */}
            <div className="border border-border rounded-xl p-5 space-y-4 bg-background">
              <div className="flex gap-2">
                <Button variant={mode === "day" ? "default" : "outline"} size="sm" onClick={() => setMode("day")}>
                  {t.modeDay}
                </Button>
                <Button variant={mode === "sixHours" ? "default" : "outline"} size="sm" onClick={() => setMode("sixHours")}>
                  {t.modeSix}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="detour-date">{t.date}</Label>
                  <Input id="detour-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                {mode === "day" && (
                  <div>
                    <Label htmlFor="detour-days">{t.days}</Label>
                    <Input
                      id="detour-days" type="number" min={1} max={60} value={days}
                      onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                    />
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="detour-season">{t.season}</Label>
                <select
                  id="detour-season"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={season}
                  disabled={isHighSeason(date)}
                  onChange={(e) => setSeasonChoice(e.target.value as Season)}
                >
                  <option value="low">{t.seasons.low}</option>
                  <option value="medium">{t.seasons.medium}</option>
                  <option value="high">{t.seasons.high}</option>
                </select>
                <p className="text-xs text-muted-foreground mt-1">{t.seasonNote}</p>
              </div>
              <div className="space-y-2 text-sm">
                {[
                  { label: t.extraDefense, value: defense, set: setDefense },
                  { label: t.extraDriver, value: additionalDriver, set: setAdditionalDriver },
                  { label: t.extraDropoff, value: hotelDropoff, set: setHotelDropoff },
                  { label: t.extraUnder21, value: under21, set: setUnder21 },
                ].map((x) => (
                  <label key={x.label} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox" checked={x.value}
                      onChange={(e) => x.set(e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                    <span>{x.label}</span>
                  </label>
                ))}
              </div>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="detour-name">{t.name}</Label>
                  <Input id="detour-name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="detour-email">{t.email}</Label>
                  <Input id="detour-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="detour-phone">{t.phone}</Label>
                  <Input id="detour-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="detour-hotel">{t.hotel}</Label>
                  <Input id="detour-hotel" value={hotel} onChange={(e) => setHotel(e.target.value)} />
                </div>
              </div>
              <div className="p-4 rounded-lg bg-muted/30 space-y-1 text-sm">
                <div className="flex justify-between font-semibold">
                  <span>{t.total}</span>
                  <span>{money(total)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>{t.depositOnDelivery}</span>
                  <span>{money(deposit)}</span>
                </div>
              </div>
              <Button className="w-full" size="lg" onClick={handleSubmit} disabled={loading}>
                {DETOUR_CHARGE_MODE === "pending" ? (
                  <>
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {t.ctaWhatsApp}
                  </>
                ) : loading ? (
                  t.processing
                ) : DETOUR_CHARGE_MODE === "full" ? (
                  t.ctaPayFull
                ) : (
                  t.ctaPayDeposit
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Who runs each service sold on the website and what we tell them when it is paid.
// Pure functions (no network), used by stripe-webhook. Never include public prices of
// tours or transport: only the net rate to report, and only when the catalog has one
// clear rate for what was sold.

export const norm = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const compact = (t: string) => norm(t).replace(/ /g, "");

// --- Tours: website name -> CRM catalog name ---------------------------------------
// `variant` = start of the website option it applies to. `rate` = which net rate of the
// catalog row applies ("" = the one without a name). `noRate` = the catalog rate depends
// on something the website doesn't ask (pick-up zone, swim program): don't state a price.
// `unit` = sold per vehicle: the website's "adults" counts vehicles, not people.
// `meetThere` = no pick-up: guests go to the provider, so the tour time is their arrival time.
interface TourLink {
  title: string; variant?: string; catalog: string; rate?: string; noRate?: boolean;
  unit?: string; meetThere?: boolean;
}
const TOUR_LINKS: TourLink[] = [
  { title: "Chichen Itza Tour", variant: "Classic", catalog: "Chichén Itzá Tour Classic" },
  { title: "Chichen Itza Tour", variant: "Mexico Plus", catalog: "Chichén Itzá Mexico Plus" },
  { title: "Chichen Itza Tour", variant: "Deluxe", catalog: "Chichén Itzá Deluxe con Cenote y Valladolid" },
  { title: "Akumal Reef, Sea Turtle Sanctuary Swim", catalog: "Akumal Reef, Sea Turtle Sanctuary Swim" },
  { title: "Dolphin Swim Experience", variant: "Playa del Carmen", catalog: "Dolphin Discovery Playa del Carmen - Maroma", noRate: true },
  { title: "Isla Mujeres Day Tour, Catamaran, Snorkeling & Beach Club", variant: "Standard", catalog: "Isla Mujeres: Catamarán, Snorkel y Beach Club", rate: "" },
  { title: "Isla Mujeres Day Tour, Catamaran, Snorkeling & Beach Club", variant: "Premium", catalog: "Isla Mujeres: Catamarán, Snorkel y Beach Club", rate: "Premium" },
  { title: "Extreme Adventuring", variant: "Shared", catalog: "Extreme Adventuring: ATV, Zipline, Cenote y Show Regional", rate: "ATV compartido" },
  { title: "Extreme Adventuring", variant: "Individual", catalog: "Extreme Adventuring: ATV, Zipline, Cenote y Show Regional", rate: "ATV individual" },
  { title: "Extreme Horseback Riding", variant: "Shared", catalog: "Extreme Horseback Riding: Caballo + ATV, Zipline, Cenote y Show", rate: "ATV compartido" },
  { title: "Extreme Horseback Riding", variant: "Individual", catalog: "Extreme Horseback Riding: Caballo + ATV, Zipline, Cenote y Show", rate: "ATV individual" },
  { title: "Cenote Adventuring", catalog: "Cenote Adventuring: 3 cenotes boutique, Show Regional y Snack" },
  { title: "Snorkeling Adventure", catalog: "Snorkeling Adventure: arrecife de Puerto Morelos" },
  { title: "Private Snorkeling", catalog: "Private Snorkeling: lancha privada en Puerto Morelos" },
  { title: "Beach Taco Tour", catalog: "Beach Taco Tour: tacos frente al mar y Puerto Morelos" },
  { title: "Puerto Maya Wave Runner", variant: "Double 30 min", catalog: "Puerto Maya Wave Runner - Double 30 min", unit: "wave runner", meetThere: true },
  { title: "Puerto Maya Wave Runner", variant: "Double 1 hour", catalog: "Puerto Maya Wave Runner - Double 1 hour", unit: "wave runner", meetThere: true },
  { title: "Mayan Jungle Tour", catalog: "Mayan Jungle Tour: lancha rápida, snorkel y ceremonia maya", meetThere: true },
  { title: "Whale Shark Snorkeling Adventure", catalog: "Whale Shark Tour con Snorkel y Transporte" },
  { title: "Extreme Adventuring + Snorkeling Adventure Package", catalog: "Super Combo: Extreme Adventuring + Snorkeling Adventure" },
  { title: "Full Experience Adventure Two Days ATV Package", catalog: "Full Experience 2 días: Snorkel + Caballo + ATV + Cenotes (Combo 3)" },
  { title: "Snorkeling Adventure with Cenote Adventure Package", catalog: "Snorkeling Adventure + Cenote Adventure (Combo 2)" },
];

const findLink = (title: string, variant: string) =>
  TOUR_LINKS.find((l) => norm(l.title) === norm(title) && (!l.variant || norm(variant).startsWith(norm(l.variant))));

/** Vehicle name when the tour is sold per vehicle ("wave runner"), else undefined. */
export const tourUnit = (title: string, variant: string) => findLink(title, variant)?.unit;

/** "2 adultos, 1 niños" or "2 wave runners". */
export function groupLabel(title: string, variant: string, adults: number, children: number): string {
  const unit = tourUnit(title, variant);
  if (unit) return `${adults} ${unit}${adults === 1 ? "" : "s"}`;
  return `${adults} adultos${children ? `, ${children} niños` : ""}`;
}

/** Arrival time as HH:MM for tours without pick-up ("1:00 PM" -> "13:00"); null for the rest. */
export function arrivalTime(title: string, variant: string, time?: string): string | null {
  if (!findLink(title, variant)?.meetThere) return null;
  const m = (time || "").trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return null;
  const h = m[3] ? (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0) : Number(m[1]);
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

const catalogName = (t: any) => norm(t?.nombre || t?.tour || t?.title || t?.name || "");
const catalogRates = (t: any): any[] => {
  const r = t?.tarifas_netas ?? t?.net_rates;
  return Array.isArray(r) ? r : [];
};

const WEEKDAYS_ES = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

/** The one net rate that applies, or null when the catalog leaves any doubt. */
function pickRate(rates: any[], link: TourLink | undefined, date?: string): any {
  if (link?.noRate || rates.length === 0) return null;
  if (link?.rate !== undefined) return rates.find((r) => norm(r.variant || "") === norm(link.rate!)) ?? null;
  // Rates per day of the week (variant "Lunes", "Miércoles (Ladies Night)"…)
  if (rates.some((r) => WEEKDAYS_ES.some((d) => norm(r.variant || "").startsWith(d)))) {
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    const day = WEEKDAYS_ES[new Date(`${date}T12:00:00Z`).getUTCDay()];
    return rates.find((r) => norm(r.variant || "").startsWith(day)) ?? null;
  }
  return rates.length === 1 ? rates[0] : null;
}

export interface NetInfo { catalogId?: string; net: number; currency: string; providerFx?: number }

/** Catalog row, provider and net rate of a website tour. */
export function resolveTour(
  catalog: any[],
  t: { title: string; variant: string; date?: string; adults: number; children: number },
): { providerName: string; net: NetInfo | null } | null {
  const title = norm(t.title);
  const variant = norm(t.variant);
  const link = findLink(t.title, t.variant);
  let match = link ? catalog.find((c) => catalogName(c) === norm(link.catalog)) : undefined;
  if (!match) {
    // Rows per ticket type ("Coco Bongo Cancún - Gold Member"): every word of the row is in "tour + option"
    const words = new Set(`${title} ${variant}`.split(" ").filter(Boolean));
    match = catalog
      .filter((c) => catalogName(c) && catalogName(c).split(" ").every((w) => words.has(w)))
      .sort((a, b) => catalogName(b).length - catalogName(a).length)[0];
  }
  if (!match) return null;
  const providerName = match.proveedor || match.provider || "";
  const rate = pickRate(catalogRates(match), link, t.date);
  const adult = Number(rate?.adult);
  const child = Number(rate?.child);
  // A rate that is missing for someone in the group would report a wrong total
  if (!rate || (t.adults > 0 && !(adult > 0)) || (t.children > 0 && !(child > 0))) {
    return { providerName, net: { catalogId: match.id, net: 0, currency: "USD" } };
  }
  const currency = String(rate.currency || rate.moneda || match.moneda || "USD").toUpperCase().includes("MXN") ? "MXN" : "USD";
  return {
    providerName,
    net: {
      catalogId: match.id,
      net: Math.round((t.adults * (adult || 0) + t.children * (child || 0)) * 100) / 100,
      currency,
      providerFx: Number(rate.tipo_cambio) > 0 ? Number(rate.tipo_cambio) : undefined,
    },
  };
}

// --- Providers ----------------------------------------------------------------------
export interface Provider { name: string; email: string | null; whatsapp?: string | null }

/** Matches despite spelling: "Jet Set" = "Jetset", "Beach Taco Tour (Grupo Extreme)" = "Grupo Extreme". */
export function findProvider(list: Provider[], name: string): Provider | undefined {
  const wanted = compact(name);
  if (!wanted || wanted === "porconfirmar") return undefined;
  return list.find((p) => compact(p.name || "") === wanted) ||
    list.find((p) => {
      const c = compact(p.name || "");
      return c.length >= 5 && (wanted.includes(c) || (wanted.length >= 5 && c.includes(wanted)));
    });
}

// Copy the provider asked for (CRM > Proveedores, notes of Grupo Extreme)
const CC: Record<string, string[]> = {
  "reservaciones@whattodoincancun.com": ["affiliates@whattodoincancun.com"],
};
export const ccFor = (email: string) => CC[email.trim().toLowerCase()] || [];

export interface Notice { providerName: string; subject: string; text: string }

const line = (label: string, value: unknown) => {
  const v = String(value ?? "").replace(/\s*[\r\n]+\s*/g, " ").trim();
  return v ? `• ${label}: ${v}` : null;
};
const mxn = (v: unknown) =>
  Number(v) > 0 ? `$${Number(v).toLocaleString("en-US", { maximumFractionDigits: 2 })} MXN` : "";

export function buildNotice(o: {
  providerName: string; service: string; date?: string; client: string; phone: string;
  intro?: string; details: (string | null)[];
}): Notice {
  const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();
  return {
    providerName: o.providerName,
    subject: oneLine(`Nueva reserva pagada — ${o.service}${o.date ? ` — ${o.date}` : ""} — ${o.client}`),
    text: [
      o.providerName ? `Hola ${o.providerName}:` : `Hola:`,
      ``,
      o.intro || `Tenemos una nueva reserva ya pagada por el cliente:`,
      ``,
      ...[line("Servicio", o.service), ...o.details, line("Cliente", o.client), line("Teléfono / WhatsApp", o.phone)]
        .filter((l) => l !== null),
      ``,
      `Por favor confirmen la reserva respondiendo a este correo.`,
      ``,
      `Gracias,`,
      `Margea Travel`,
      `admin@margeatravel.com · +52 998 233 4867`,
    ].join("\n"),
  };
}

const AGENCY_RATE = "la de agencia acordada con Margea Travel";

export function tourNotice(o: {
  providerName: string; title: string; variant: string; date?: string; time?: string;
  adults: number; children: number; client: string; phone: string; notes?: string; net: NetInfo | null;
}): Notice {
  return buildNotice({
    providerName: o.providerName, service: o.title, date: o.date, client: o.client, phone: o.phone,
    details: [
      line("Opción", o.variant),
      line("Fecha", o.date),
      line("Hora", o.time),
      tourUnit(o.title, o.variant)
        ? line("Motos", `${o.adults} doble(s), hasta 2 personas cada una`)
        : line("Personas", `${o.adults} adulto(s)${o.children ? `, ${o.children} niño(s)` : ""}`),
      line("Notas del cliente", o.notes),
      o.net && o.net.net > 0
        ? line("Tarifa neta a reportar", `$${o.net.net.toFixed(2)} ${o.net.currency}`)
        : line("Tarifa", AGENCY_RATE),
    ],
  });
}

/** One email with both legs, with the flight the driver has to follow. */
export function transportNotice(m: Record<string, string>, client: string, phone: string): Notice {
  const round = m.is_round_trip === "true";
  const airport = (v?: string) => /\b(airport|aeropuerto|cun|tqo)\b/i.test(v || "");
  const usesAirport = airport(m.pickup_address) || airport(m.dropoff_address);
  const leg = (from: string, to: string, date: string, time: string, flight: string) => [
    line("Fecha", date),
    line("Hora de recogida", time),
    line("Recoger en", from),
    line("Llevar a", to),
    flight ? line("Vuelo", flight) : usesAirport ? line("Vuelo", "pendiente, se los enviamos en cuanto el cliente lo comparta") : null,
  ];
  return buildNotice({
    providerName: "Jet Set",
    service: `Transporte privado ${round ? "redondo" : "sencillo"}`,
    date: m.date, client, phone,
    details: [
      line("Pasajeros", m.passengers),
      Number(m.extra_stops) > 0 ? line("Paradas extra", m.extra_stops) : null,
      line("Notas del cliente", m.notes),
      line("Tarifa", AGENCY_RATE),
      ``,
      ...(round ? [`IDA`] : []),
      ...leg(m.pickup_address, m.dropoff_address, m.date, m.time, [m.airline, m.flight_number].filter(Boolean).join(" ")),
      ...(round ? [``, `REGRESO`, ...leg(m.dropoff_address, m.pickup_address, m.return_date, m.return_time, m.return_flight_number || "")] : []),
      ``,
    ],
  });
}

export interface OtherSale { label: string; client: string; phone: string; email: string; notice: Notice }

/** Paid services that are not tours, transport or stays. Null when the session is none of them. */
export function otherSale(m: Record<string, string>): OtherSale | null {
  const make = (label: string, client: string, phone: string, email: string, n: Omit<Parameters<typeof buildNotice>[0], "client" | "phone">) => ({
    label, client: client || "Cliente web", phone: phone || "", email: email || "",
    notice: buildNotice({ ...n, client: client || "Cliente web", phone: phone || "" }),
  });
  if (m.carSlug) {
    return make("Renta de auto", m.driverName, m.driverPhone, m.driverEmail, {
      providerName: "YAAB Rental Car", service: `Renta de ${m.carName || m.carSlug}`, date: m.pickupDate,
      intro: `Tenemos una nueva renta con el anticipo ya pagado por el cliente. Por favor confirmen disponibilidad:`,
      details: [
        line("Entrega", [m.pickupDate, m.pickupTime, m.pickupLocation].filter(Boolean).join(" · ")),
        line("Devolución", [m.returnDate, m.returnTime, m.returnLocation].filter(Boolean).join(" · ")),
        line("Días", m.totalDays),
        line("Conductor adicional", m.additionalDriver === "true" ? "sí" : ""),
        line("Total de la renta", mxn(m.totalMxn)),
        line("Anticipo pagado a Margea Travel", mxn(m.depositMxn)),
        line("Saldo a cobrar en la entrega", mxn(m.balanceDueMxn) || "ninguno"),
        line("Depósito en garantía a la entrega", mxn(m.securityDepositMxn)),
        line("Notas del cliente", m.notes),
      ],
    });
  }
  if (m.kind === "detour-golf-cart") {
    return make("Carrito de golf en Tulum", m.driverName, m.driverPhone, m.driverEmail, {
      providerName: "Detour Golf Cart Hire", service: "Renta de carrito de golf en Tulum", date: m.date,
      intro: `Tenemos una nueva renta ya pagada en línea. Por favor confirmen disponibilidad:`,
      details: [
        line("Fecha", m.date),
        line("Duración", m.mode === "sixHours" ? "6 horas" : `${m.days || 1} día(s)`),
        line("Hotel", m.hotel),
        line("Extras", m.extras),
        line("Total de la renta", mxn(m.totalMxn)),
        line("Pagado a Margea Travel", mxn(m.chargeMxn)),
        line("Saldo a cobrar en la entrega", mxn(m.balanceDueMxn) || "ninguno"),
        line("Depósito en garantía a la entrega", mxn(m.securityDepositMxn)),
      ],
    });
  }
  if (m.type === "golf_tee_time") {
    return make("Tee time de golf", m.player_name, m.player_phone, m.player_email, {
      providerName: m.course_name || "", service: `Tee time — ${m.course_name || ""}`, date: m.preferred_date,
      intro: `Tenemos un tee time ya pagado por el cliente. Por favor confirmen disponibilidad:`,
      details: [
        line("Fecha", m.preferred_date), line("Hora solicitada", m.preferred_time),
        line("Jugadores", m.number_of_players), line("Tipo de tarifa", m.rate_type),
        line("Notas del cliente", m.notes), line("Tarifa", AGENCY_RATE),
      ],
    });
  }
  if (m.route_name && m.aircraft) {
    return make("Vuelo privado", m.customer_name, m.customer_phone, m.customer_email, {
      providerName: "Vuelatour", service: `Vuelo privado — ${m.route_name}`, date: m.desired_date,
      intro: `Tenemos un vuelo con el depósito ya pagado por el cliente. Por favor confirmen disponibilidad:`,
      details: [
        line("Aeronave", m.aircraft), line("Tipo de vuelo", m.flight_type), line("Fecha", m.desired_date),
        line("Pasajeros", m.passengers), line("Zona de recogida", m.pickup_area),
        line("Notas del cliente", m.notes), line("Tarifa", AGENCY_RATE),
      ],
    });
  }
  if (m.car_id && m.car_name) {
    return make("Auto exótico", m.driver_name, m.phone, m.email, {
      providerName: "Autos exóticos", service: `Auto exótico — ${m.car_name}`, date: m.date,
      intro: `Tenemos una reserva de auto exótico pagada por el cliente. Por favor confirmen disponibilidad:`,
      details: [
        line("Experiencia", [m.experience_name, m.experience_duration].filter(Boolean).join(" · ")),
        line("Fecha", m.date), line("Hora solicitada", m.preferred_time), line("Tarifa", AGENCY_RATE),
      ],
    });
  }
  return null;
}

/** WhatsApp link with the message ready, for providers without an email. */
export function whatsappLink(phone: string | null | undefined, text: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  return digits.length >= 10 ? `https://wa.me/${digits}?text=${encodeURIComponent(text.replace("respondiendo a este correo", "respondiendo a este mensaje"))}` : "";
}

// Same Stripe % the CRM applies to every sale, so this email and Ventas show the same profit
const STRIPE_PERCENT = 5;

/** What the client paid, our net cost and the profit. For Margea's own email only. */
export function profitLines(o: { total: number; currency: string; cost: number; complete: boolean }): string[] {
  const m = (v: number) =>
    `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${o.currency}`;
  const paid = `Pagó el cliente: ${m(o.total)}`;
  if (!o.complete) {
    return [paid, `Precio neto: falta capturarlo${o.cost > 0 && Number.isFinite(o.cost) ? ` (conocido hasta ahora: ${m(o.cost)})` : ""}`, `Ganancia: pendiente hasta tener el neto`];
  }
  const stripe = Math.round(o.total * STRIPE_PERCENT) / 100;
  return [
    paid,
    `Precio neto (proveedor): ${m(o.cost)}`,
    `Comisión de Stripe (${STRIPE_PERCENT}%): ${m(stripe)}`,
    `Ganancia de Margea: ${m(Math.round((o.total - o.cost - stripe) * 100) / 100)}`,
  ];
}

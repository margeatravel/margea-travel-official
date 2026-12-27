// Stripe webhook for margeatravel.com payments (tours, transport, stays, cart).
// Mirrors the WhatsApp bot flow: on confirmed payment, once per session —
// client confirmation email, internal sale email, provider email with net
// rate (tours/transport), and a CRM sale in Margea Operaciones.
// Idempotent: web_payment_events claims the session before processing.
//
// Required secrets (Supabase Edge Functions):
//   STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET_WEB, RESEND_API_KEY,
//   CRM_AGENT_KEY (Operaciones AGENT_API_KEY)
// Optional: CRM_FUNCTIONS_URL, EMAIL_FROM, EMAIL_INTERNAL_TO
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import {
  arrivalTime, catalogIdByName, ccFor, findProvider, groupLabel, guestInfoLines, norm, otherSale, profitLines, resolveTour, resolveTransport, tourNotice, tourUnit, transportNotice, whatsappLink,
  type NetInfo, type Notice, type OtherSale, type Provider,
} from "../_shared/providers.ts";

const FROM = Deno.env.get("EMAIL_FROM") || "Margea Travel <reservas@margeatravel.com>";
const INTERNAL_TO = Deno.env.get("EMAIL_INTERNAL_TO") || "admin@margeatravel.com";
const CRM_BASE = Deno.env.get("CRM_FUNCTIONS_URL") ||
  "https://togmuxhqyfiozxciwcwf.supabase.co/functions/v1";

const STAY_RATES: Record<string, { tax: number; commission: number }> = {
  azara: { tax: 5, commission: 15 },
  seaside: { tax: 5, commission: 18 },
  riva: { tax: 5, commission: 15 },
};

interface Service {
  kind: "Tour" | "Transporte" | "Otro";
  description: string;
  date?: string;
  time?: string;
  people?: string;
  salePrice: number;
  currency: string;
  tourTitle?: string;
  variantTitle?: string;
  adults?: number;
  children?: number;
  propertyTitle?: string;
  // Transport only: what the driver needs for the pick-up
  flight?: string;
  pickup?: string;
}

const money = (n: number, c: string) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${c}`;

async function sendEmail(
  to: string, subject: string, text: string,
  extra: { cc?: string[]; bcc?: string[]; reply_to?: string } = {},
): Promise<boolean> {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key || !to) return false;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, text, ...extra }),
  });
  if (!r.ok) console.error("[webhook] Resend error", r.status, await r.text());
  return r.ok;
}

async function crm(path: string, init: RequestInit = {}): Promise<any> {
  const key = Deno.env.get("CRM_AGENT_KEY");
  if (!key) { console.error("[webhook] CRM_AGENT_KEY no configurada"); return null; }
  const r = await fetch(`${CRM_BASE}/${path}`, {
    ...init,
    headers: { "x-agent-key": key, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  if (!r.ok) {
    console.error("[webhook] CRM", path, r.status, await r.text());
    return null;
  }
  return r.json().catch(() => null);
}

function servicesFromSession(s: Stripe.Checkout.Session): Service[] {
  const m = s.metadata || {};
  const total = (s.amount_total || 0) / 100;
  const currency = (s.currency || "mxn").toUpperCase();
  if (m.kind === "tour" || m.tour_id) {
    return [{
      kind: "Tour",
      description: `${m.tour_title || "Tour"}${m.variant_title ? ` (${m.variant_title})` : ""} · hora ${m.time || ""} · ${groupLabel(m.tour_title || "", m.variant_title || "", Number(m.adults || 0), Number(m.children || 0))}`,
      date: m.date, time: m.time,
      people: `${Number(m.adults || 0) + Number(m.children || 0)} personas`,
      salePrice: total, currency,
      tourTitle: m.tour_title, variantTitle: m.variant_title,
      adults: Number(m.adults || 0), children: Number(m.children || 0),
    }];
  }
  if (m.kind === "transport" || m.route_type === "custom") {
    const flight = [m.airline, m.flight_number].filter(Boolean).join(" ");
    const returnFlight = m.return_flight_number || "";
    const out: Service[] = [{
      kind: "Transporte",
      flight, pickup: m.pickup_address,
      description: `Traslado privado ${m.pickup_address || ""} → ${m.dropoff_address || ""} · hora ${m.time || ""}${flight ? ` · vuelo ${flight}` : ""}${Number(m.extra_stops) > 0 ? ` · ${m.extra_stops} parada(s) extra` : ""} · ${m.passengers || ""} personas`,
      date: m.date, time: m.time, people: `${m.passengers || ""} personas`,
      salePrice: m.is_round_trip === "true" ? total / 2 : total, currency,
    }];
    if (m.is_round_trip === "true") {
      out.push({
        kind: "Transporte",
        flight: returnFlight, pickup: m.dropoff_address,
        description: `Traslado privado regreso ${m.dropoff_address || ""} → ${m.pickup_address || ""} · hora ${m.return_time || ""}${returnFlight ? ` · vuelo ${returnFlight}` : ""} · ${m.passengers || ""} personas`,
        date: m.return_date, time: m.return_time, people: `${m.passengers || ""} personas`,
        salePrice: total / 2, currency,
      });
    }
    return out;
  }
  if (m.kind === "stay" || m.propertyId) {
    return [{
      kind: "Otro",
      description: `${m.propertyTitle || "Estancia"} · salida ${m.checkOut || ""} · ${m.guests || ""} personas · Proveedor: Propietario`,
      date: m.checkIn, people: `${m.guests || ""} personas`,
      salePrice: total, currency, propertyTitle: m.propertyTitle,
    }];
  }
  if (m.kind === "cart" || m.cart_checkout === "true") {
    try {
      const compact = Object.keys(m).filter((k) => /^item_\d+$/.test(k))
        .sort((a, b) => Number(a.slice(5)) - Number(b.slice(5)))
        .map((k) => {
          const x = JSON.parse(m[k]);
          return { tourTitle: x.t, variantTitle: x.v, date: x.d, time: x.h, adults: x.a, children: x.c,
            adultPrice: x.ap, childPrice: x.cp, currency: x.cu };
        });
      const items = compact.length ? compact : JSON.parse(m.items_json || "[]");
      return items.map((i: any) => ({
        kind: "Tour" as const,
        description: `${i.tourTitle} (${i.variantTitle || ""}) · hora ${i.time || ""} · ${groupLabel(i.tourTitle || "", i.variantTitle || "", i.adults || 0, i.children || 0)}`,
        date: i.date, time: i.time,
        people: `${(i.adults || 0) + (i.children || 0)} personas`,
        salePrice: (i.adults || 0) * (i.adultPrice || 0) + (i.children || 0) * (i.childPrice || 0),
        currency: i.currency || currency,
        tourTitle: i.tourTitle, variantTitle: i.variantTitle, adults: i.adults || 0, children: i.children || 0,
      }));
    } catch { /* fall through */ }
  }
  return [];
}

async function loadCatalog(): Promise<any[]> {
  const catalog = await crm("agent-catalog");
  const tours = catalog?.tours || catalog?.data || catalog;
  return Array.isArray(tours) ? tours : [];
}

async function loadProviders(): Promise<Provider[]> {
  const data = await crm("agent-providers");
  const list = data?.providers || data?.data || data;
  return Array.isArray(list) ? list : [];
}

// Emails each provider (hidden copy to Margea, replies go to Margea). When there is no
// provider or no email, Margea gets the message ready to forward instead.
async function notifyProviders(notices: Notice[]): Promise<void> {
  if (!notices.length) return;
  const providers = await loadProviders();
  for (const n of notices) {
    const provider = findProvider(providers, n.providerName);
    const sent = !!provider?.email && await sendEmail(provider.email, n.subject, n.text, {
      ...(ccFor(provider.email).length ? { cc: ccFor(provider.email) } : {}),
      bcc: [INTERNAL_TO],
      reply_to: INTERNAL_TO,
    });
    if (sent) continue;
    const why = !provider
      ? `${n.providerName ? `"${n.providerName}"` : "El proveedor de este servicio"} no está en CRM > Proveedores. Agrégalo con su email y la próxima vez se le avisa solo.`
      : !provider.email
        ? `${provider.name} no tiene email en CRM > Proveedores.`
        : `No se pudo enviar el email a ${provider.name} (${provider.email}).`;
    const wa = whatsappLink(provider?.whatsapp, n.text);
    await sendEmail(INTERNAL_TO, `⚠️ Avísale tú al proveedor — ${n.subject}`,
      [why, ``, ...(wa ? [`Mandárselo por WhatsApp con un toque:`, wa, ``] : []),
       `Mensaje para el proveedor:`, `----------`, n.text].join("\n"));
  }
}

async function usdToMxn(): Promise<number> {
  try {
    const d = await (await fetch("https://open.er-api.com/v6/latest/USD")).json();
    return Math.round((d?.rates?.MXN || 0) * 100) / 100;
  } catch { return 0; }
}

// Sale date in Cancún (UTC-5), YYYY-MM-DD.
const cancunDate = (unix: number) => new Date((unix - 5 * 3600) * 1000).toISOString().slice(0, 10);

/** CRM sale of a service in MXN that is not a tour, transport or stay. True when it was saved. */
async function registerOther(o: OtherSale, session: Stripe.Checkout.Session, total: number): Promise<boolean> {
  const c = o.crm!;
  try {
    const catalog = await loadCatalog();
    const sale = await crm("agent-create-sale", {
      method: "POST",
      body: JSON.stringify({
        fecha: cancunDate(session.created),
        cliente_nombre: o.client,
        cliente_telefono: o.phone || null,
        cliente_email: o.email || null,
        moneda: "MXN",
        ingreso: total,
        costo: c.cost,
        vendedor: "Santiago Castilla",
        notas: `Venta web margeatravel.com · Stripe ${session.id}\n• ${c.description} — ${c.date}`,
        stripe_payment_id: session.id,
        servicios: [{
          tipo: c.tipo, descripcion: c.description, catalogo_id: catalogIdByName(catalog, c.catalogName),
          fecha_servicio: /^\d{4}-\d{2}-\d{2}$/.test(c.date || "") ? c.date : null,
          proveedor: o.notice.providerName, punto_recogida: c.pickup || null,
          costo_neto: c.cost, precio_venta: total,
        }],
      }),
    });
    return !!sale;
  } catch (e) {
    console.error("[webhook] other sale", e);
    return false;
  }
}

serve(async (req: Request) => {
  const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { apiVersion: "2023-10-16" });
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET_WEB") || "";
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, req.headers.get("stripe-signature") || "", secret);
  } catch (e) {
    console.error("[webhook] signature", e);
    return new Response("bad signature", { status: 400 });
  }
  if (event.type !== "checkout.session.completed" &&
      event.type !== "checkout.session.async_payment_succeeded") {
    return new Response(JSON.stringify({ ok: true, ignored: event.type }), { status: 200 });
  }
  const session = event.data.object as Stripe.Checkout.Session;
  if (session.payment_status !== "paid") {
    return new Response(JSON.stringify({ ok: true, unpaid: true }), { status: 200 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
  const { error: claimError } = await supabase
    .from("web_payment_events")
    .insert({ session_id: session.id, event_id: event.id });
  if (claimError) {
    return new Response(JSON.stringify({ ok: true, duplicate: true }), { status: 200 });
  }

  const m = session.metadata || {};
  const clientName = m.guestName || m.full_name || session.customer_details?.name || "Cliente web";
  const clientEmail = m.guestEmail || m.email || session.customer_details?.email || "";
  const clientPhone = m.guestPhone || m.whatsapp_e164 || m.phone || session.customer_details?.phone || "";
  const total = (session.amount_total || 0) / 100;
  const currency = (session.currency || "mxn").toUpperCase();
  const services = servicesFromSession(session);
  const alerts: string[] = [];

  const other = services.length === 0 ? otherSale(m) : null;
  if (other) {
    // Cars, golf, flights: their own pages email the client. The CRM sale is entered by hand
    // unless we know what we pay the provider (golf carts).
    const c = other.crm;
    const registered = c && currency === "MXN" ? await registerOther(other, session, total) : false;
    await sendEmail(INTERNAL_TO, `💰 Venta pagada web — ${other.label} — ${other.client} — ${money(total, currency)}`,
      [`Pago recibido en margeatravel.com: ${money(total, currency)}`, ``,
       `Cliente: ${other.client}`, `Teléfono: ${other.phone || "no lo dejó"}`, `Email: ${other.email || "no lo dejó"}`, ``,
       ...(c ? [...profitLines({ total, currency, cost: c.cost, complete: true }), ``] : []),
       registered
         ? `La venta ya quedó en el CRM. Sesión de Stripe: ${session.id}`
         : `Falta registrar la venta en el CRM. Sesión de Stripe: ${session.id}`, ``,
       `Mensaje para el proveedor:`, `----------`, other.notice.text].join("\n"));
    await notifyProviders([other.notice]);
    return new Response(JSON.stringify({ ok: true, other: other.label }), { status: 200 });
  }

  if (services.length === 0) {
    await sendEmail(INTERNAL_TO, `⚠️ Pago web sin procesar — ${money(total, currency)}`,
      `Pago confirmado en la página sin datos de servicio. Sesión ${session.id}, cliente ${clientName} ${clientEmail}. Revisar en Stripe.`);
    return new Response(JSON.stringify({ ok: true, unknown: true }), { status: 200 });
  }

  const lines = services.map((s) => `• ${s.description} — ${s.date || ""} — ${money(s.salePrice, s.currency)}`);
  if (clientEmail) {
    await sendEmail(clientEmail, `Reserva confirmada — Margea Travel`,
      [`Hola ${clientName},`, ``, `Tu reserva quedó confirmada y pagada:`, ``, ...lines, ``,
       `Total pagado: ${money(total, currency)}`, ``,
       ...guestInfoLines(services.map((s) => s.tourTitle)),
       `Gracias por reservar con Margea Travel.`, `reservas@margeatravel.com`].join("\n"));
  }
  // Provider notices and net cost of each service
  const nets: (NetInfo | null)[] = [];
  const notices: Notice[] = [];
  const catalog = services.some((s) => s.kind !== "Otro") ? await loadCatalog().catch(() => []) : [];
  for (const svc of services) {
    if (svc.kind === "Transporte") { nets.push(resolveTransport(catalog, m as Record<string, string>)); continue; }
    if (svc.kind !== "Tour") { nets.push(null); continue; }
    const tour = {
      title: svc.tourTitle || "", variant: svc.variantTitle || "", date: svc.date,
      adults: svc.adults || 0, children: svc.children || 0,
    };
    const found = resolveTour(catalog, tour);
    nets.push(found?.net ?? null);
    if (!found) alerts.push(`Tour sin proveedor en el catálogo: ${tour.title} (${tour.variant})`);
    else if (!(found.net && found.net.net > 0)) alerts.push(`Falta tarifa neta en el catálogo: ${tour.title} (${tour.variant})`);
    notices.push(tourNotice({
      ...tour, providerName: found?.providerName || "", time: svc.time,
      client: clientName, phone: clientPhone, notes: m.notes, net: found?.net ?? null,
    }));
  }
  if (services.some((s) => s.kind === "Transporte")) {
    const legNet = nets.find((n, i) => services[i].kind === "Transporte" && n)?.net || 0;
    notices.push(transportNotice(m as Record<string, string>, clientName, clientPhone, legNet));
    if (!legNet) alerts.push("Falta el costo de Jet Set: la ruta no está en su tabla de tarifas");
    else if (Number(m.extra_stops) > 0) alerts.push("El costo de Jet Set no incluye las paradas extra: confirmarlo");
  }
  // A failed notice must not stop the sale from reaching the CRM
  await notifyProviders(notices).catch((e) => console.error("[webhook] notices", e));

  // CRM sale in Margea Operaciones (agent-create-sale). Income = amount paid;
  // cost = catalog net rates. A provider with its own exchange rate (net_rates[].tipo_cambio,
  // e.g. Coco Bongo) has its USD cost converted to MXN at that rate.
  const saleCurrency = currency === "USD" ? "USD" : "MXN";
  const fx = await usdToMxn();
  let costMxn = 0;
  const costOf: (number | null)[] = services.map(() => null); // MXN per service, null = unknown
  services.forEach((s, i) => {
    const n = nets[i];
    if (n && n.net > 0) costOf[i] = n.currency === "USD" ? n.net * (n.providerFx || fx) : n.net;
    if (s.kind === "Otro") {
      const key = Object.keys(STAY_RATES).find((k) => norm(s.propertyTitle || "").includes(k));
      if (key) {
        const netSale = s.salePrice * (1 - STAY_RATES[key].commission / 100);
        costOf[i] = s.currency === "USD" ? netSale * fx : netSale;
      }
    }
    costMxn += costOf[i] || 0;
  });
  const missingFx = saleCurrency === "USD" || services.some((s, i) => nets[i]?.currency === "USD");
  const costo = Math.round((saleCurrency === "USD" ? costMxn / fx : costMxn) * 100) / 100;
  // Only Margea sees what we pay and what we earn: never the client or the provider
  await sendEmail(INTERNAL_TO, `💰 Venta pagada web — ${clientName} — ${money(total, currency)}`,
    [`Venta pagada en margeatravel.com`, ``,
     `Cliente: ${clientName}`,
     `Teléfono: ${clientPhone || "no lo dejó"}`,
     `Email: ${clientEmail || "no lo dejó"}`,
     ...(m.notes ? [`Notas del cliente: ${m.notes}`] : []),
     ``, ...lines, ``,
     ...profitLines({ total, currency: saleCurrency, cost: costo, complete: costOf.every((v) => v !== null) && !(missingFx && !(fx > 0)) }),
     ...(services.some((s) => s.kind === "Transporte" && !s.flight)
       ? [``, `Falta número de vuelo en un traslado: si va o viene del aeropuerto, pedírselo al cliente.`] : []),
     ...(alerts.length ? [``, `Revisar: ${alerts.join(" | ")}`] : []),
    ].join("\n"));

  if (missingFx && !(fx > 0)) {
    await sendEmail(INTERNAL_TO, `⚠️ Venta web no entró al CRM — ${clientName}`,
      `Pago ${money(total, currency)}, sesión ${session.id}. No se pudo obtener el tipo de cambio USD/MXN; captúrala a mano.`);
    return new Response(JSON.stringify({ ok: true, crm: false }), { status: 200 });
  }
  const personas = (s: Service) => {
    // Sold per vehicle: how many people ride is unknown, the description says how many vehicles
    if (s.kind === "Tour" && tourUnit(s.tourTitle || "", s.variantTitle || "")) return null;
    const n = (s.adults || 0) + (s.children || 0) || parseInt(s.people || "", 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const validDate = (d?: string) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null);
  const salePayload = {
    fecha: cancunDate(session.created),
    cliente_nombre: clientName,
    cliente_telefono: clientPhone || null,
    cliente_email: clientEmail || null,
    moneda: saleCurrency,
    ...(saleCurrency === "USD" ? { tipo_cambio: fx } : {}),
    ingreso: total,
    costo,
    vendedor: "Santiago Castilla",
    notas: [
      `Venta web margeatravel.com · Stripe ${session.id}`,
      ...services.map((s) => `• ${s.description} — ${s.date || ""}`),
      m.notes ? `Notas del cliente: ${m.notes}` : "",
      alerts.length ? `Revisar: ${alerts.join(" | ")}` : "",
    ].filter(Boolean).join("\n"),
    stripe_payment_id: session.id,
    servicios: services.map((s, i) => ({
      tipo: s.kind,
      descripcion: s.description.slice(0, 1000),
      catalogo_id: nets[i]?.catalogId || null,
      ...(s.kind === "Transporte" ? {
        modalidad: "Sencillo",
        proveedor: "Jet Set",
        vuelo: s.flight?.slice(0, 100) || null,
        hora_recogida: s.time || null,
        punto_recogida: s.pickup?.slice(0, 500) || null,
      } : {}),
      // Totals of this service (group included), so Ventas, Tours programados and
      // Cuentas por pagar show what was charged and what is owed to the provider
      ...(s.kind !== "Otro" && nets[i] && nets[i]!.net > 0 && nets[i]!.currency === s.currency.toUpperCase()
        ? { costo_neto: nets[i]!.net, precio_venta: Math.round(s.salePrice * 100) / 100 } : {}),
      ...(s.kind === "Tour" ? { hora_recogida: arrivalTime(s.tourTitle || "", s.variantTitle || "", s.time) } : {}),
      fecha_servicio: validDate(s.date),
      personas: personas(s),
    })),
  };
  const sale = total > 0 ? await crm("agent-create-sale", {
    method: "POST",
    body: JSON.stringify(salePayload),
  }) : null;
  if (!sale) {
    await sendEmail(INTERNAL_TO, `⚠️ Venta web no entró al CRM — ${clientName}`,
      `Pago ${money(total, currency)}, sesión ${session.id}. Revisar CRM_AGENT_KEY / agent-create-sale (logs de stripe-webhook).`);
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200 });
});


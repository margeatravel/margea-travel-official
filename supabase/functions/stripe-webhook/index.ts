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
}

const money = (n: number, c: string) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${c}`;

async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key || !to) return false;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, text }),
  });
  if (!r.ok) console.error("[webhook] Resend error", r.status, await r.text());
  return r.ok;
}

async function crm(path: string, init: RequestInit = {}): Promise<any> {
  const key = Deno.env.get("CRM_AGENT_KEY");
  if (!key) return null;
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
      description: `${m.tour_title || "Tour"}${m.variant_title ? ` (${m.variant_title})` : ""} · hora ${m.time || ""} · ${m.adults || 0} adultos${Number(m.children) ? `, ${m.children} niños` : ""}`,
      date: m.date, time: m.time,
      people: `${Number(m.adults || 0) + Number(m.children || 0)} personas`,
      salePrice: total, currency,
      tourTitle: m.tour_title, variantTitle: m.variant_title,
      adults: Number(m.adults || 0), children: Number(m.children || 0),
    }];
  }
  if (m.kind === "transport" || m.route_type === "custom") {
    const out: Service[] = [{
      kind: "Transporte",
      description: `Traslado privado ${m.pickup_address || ""} → ${m.dropoff_address || ""} · hora ${m.time || ""} · ${m.passengers || ""} personas`,
      date: m.date, time: m.time, people: `${m.passengers || ""} personas`,
      salePrice: m.is_round_trip === "true" ? total / 2 : total, currency,
    }];
    if (m.is_round_trip === "true") {
      out.push({
        kind: "Transporte",
        description: `Traslado privado regreso ${m.dropoff_address || ""} → ${m.pickup_address || ""} · hora ${m.return_time || ""} · ${m.passengers || ""} personas`,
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
      const items = JSON.parse(m.items_json || "[]");
      return items.map((i: any) => ({
        kind: "Tour" as const,
        description: `${i.tourTitle} (${i.variantTitle || ""}) · hora ${i.time || ""} · ${i.adults || 0} adultos${i.children ? `, ${i.children} niños` : ""}`,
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

const norm = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const catalogName = (t: any) => norm(t.tour || t.title || t.name || "");

// Catalog rows can be one per ticket type (e.g. "Coco Bongo Cancún - Gold Member").
// Prefer the longest catalog name whose words all appear in "tour + variant"
// and that has net rates; otherwise fall back to the tour-title match.
function findCatalogMatch(tours: any[], tourTitle: string, variantTitle: string): any {
  const title = norm(tourTitle);
  const words = new Set(norm(`${tourTitle} ${variantTitle}`).split(" ").filter(Boolean));
  const byWords = tours
    .filter((t) => {
      const name = catalogName(t);
      return name && (t.net_rates || []).length > 0 &&
        name.split(" ").every((w: string) => words.has(w));
    })
    .sort((a, b) => catalogName(b).length - catalogName(a).length)[0];
  if (byWords) return byWords;
  return tours.find((t: any) =>
    catalogName(t) === title || catalogName(t).includes(title) || title.includes(catalogName(t))
  );
}

const WEEKDAYS_ES = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

// Net rates can be per day of the week (variant "Lunes", "Miércoles (Ladies Night)"…).
function pickRate(rates: any[], date?: string): any {
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const day = WEEKDAYS_ES[new Date(`${date}T12:00:00Z`).getUTCDay()];
    const byDay = rates.find((r) => norm(r.variant || "").startsWith(day));
    if (byDay) return byDay;
  }
  return rates[0];
}

async function providerEmailFor(svc: Service, clientName: string, clientPhone: string, alerts: string[]) {
  const catalog = await crm("agent-catalog");
  const tours = catalog?.tours || catalog?.data || catalog || [];
  const match = findCatalogMatch(Array.isArray(tours) ? tours : [], svc.tourTitle || "", svc.variantTitle || "");
  if (!match) { alerts.push(`Sin tarifa neta en catálogo para: ${svc.tourTitle}`); return; }
  const rates = match.net_rates || [];
  const rate = pickRate(rates, svc.date);
  if (!rate) { alerts.push(`Catálogo sin tarifa neta para: ${svc.tourTitle}`); return; }
  const net = (svc.adults || 0) * Number(rate.adult || 0) +
    (svc.children || 0) * Number(rate.child || rate.adult || 0);
  const providerName = match.proveedor || match.provider || "";
  const providers = await crm("agent-providers");
  const list = providers?.providers || providers?.data || providers || [];
  const provider = (Array.isArray(list) ? list : []).find((p: any) =>
    norm(p.name || "") === norm(providerName));
  if (!provider?.email) { alerts.push(`Proveedor sin email: ${providerName || svc.tourTitle}`); return; }
  const subject = `Nueva reserva pagada — ${svc.tourTitle} — ${svc.date || ""} — ${clientName}`;
  const text = [
    `Hola ${providerName},`,
    ``,
    `Les confirmamos una nueva reserva ya pagada:`,
    ``,
    `• Actividad: ${svc.tourTitle}`,
    svc.variantTitle ? `• Tipo de boleto / opción: ${svc.variantTitle}` : ``,
    `• Fecha: ${svc.date || ""}`,
    `• Hora: ${svc.time || ""}`,
    `• Personas: ${svc.people || ""}`,
    `• Cliente: ${clientName}`,
    clientPhone ? `• Teléfono del cliente: ${clientPhone}` : ``,
    `• Precio a reportar: ${money(net, rate.currency || rate.moneda || match.moneda || "USD")}`,
    ``,
    `Por favor confirmen la reserva respondiendo a este correo.`,
    ``,
    `Gracias,`,
    `Margea Travel`,
    `reservas@margeatravel.com`,
  ].filter(Boolean).join("\n");
  await sendEmail(provider.email, subject, text);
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
  const clientPhone = m.guestPhone || m.whatsapp_e164 || session.customer_details?.phone || "";
  const total = (session.amount_total || 0) / 100;
  const currency = (session.currency || "mxn").toUpperCase();
  const services = servicesFromSession(session);
  const alerts: string[] = [];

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
       `Gracias por reservar con Margea Travel.`, `reservas@margeatravel.com`].join("\n"));
  }
  await sendEmail(INTERNAL_TO, `💰 Venta pagada web — ${clientName} — ${money(total, currency)}`,
    [`Venta pagada en margeatravel.com`, ``, ...lines, ``, `Total: ${money(total, currency)}`].join("\n"));

  for (const svc of services) {
    if (svc.kind === "Tour") await providerEmailFor(svc, clientName, clientPhone, alerts);
    if (svc.kind === "Transporte") {
      alerts.push(`Transporte Jet Set sin tarifa neta conectada: ${svc.description} ${svc.date || ""}`);
    }
  }
  if (alerts.length) {
    await sendEmail(INTERNAL_TO, `⚠️ Falta email a proveedor — venta web ${clientName}`,
      alerts.join("\n"));
  }

  const crmServices = services.map((s) => {
    let netCost = 0;
    if (s.kind === "Otro") {
      const key = Object.keys(STAY_RATES).find((k) => norm(s.propertyTitle || "").includes(k));
      if (key) netCost = Math.round(s.salePrice * (1 - STAY_RATES[key].commission / 100) * 100) / 100;
    }
    return {
      type: s.kind,
      description: s.description,
      service_date: s.date || null,
      sale_price: s.salePrice,
      price_currency: s.currency,
      net_cost: netCost,
    };
  });
  const sale = await crm("agent-create-sale", {
    method: "POST",
    body: JSON.stringify({
      client_name: clientName,
      client_email: clientEmail || null,
      client_phone: clientPhone || null,
      seller_name: "Santiago Castilla",
      currency,
      income_amount: total,
      notes: `Venta web margeatravel.com · Stripe ${session.id}`,
      services: crmServices,
    }),
  });
  if (!sale) {
    await sendEmail(INTERNAL_TO, `⚠️ Venta web no entró al CRM — ${clientName}`,
      `Pago ${money(total, currency)}, sesión ${session.id}. Revisar CRM_AGENT_KEY / agent-create-sale.`);
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200 });
});

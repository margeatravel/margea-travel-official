// Adds people who fill website forms to CRM > Clientes (never creates sales).
// Two callers:
//  - the website, when someone submits a booking/checkout/member form: { form, nombre, email, ... }
//  - the web_payment_events trigger, when a payment is confirmed: { stripe_session_id }.
//    Covers tours, where the name and email are only asked for on Stripe's page.
import { safeInput, saveClient } from "../_shared/webForms.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const FORMS: Record<string, { origen: string; nota: string }> = {
  "stay": { origen: "Web - Hospedaje", nota: "Llenó una reserva de hospedaje" },
  "tour": { origen: "Web - Tour", nota: "Llenó una reserva de tour" },
  "transport": { origen: "Web - Transporte", nota: "Llenó una reserva de transporte" },
  "flight": { origen: "Web - Vuelos", nota: "Llenó una reserva de vuelo" },
  "car": { origen: "Web - Renta de auto", nota: "Llenó una renta de auto" },
  "golf-cart": { origen: "Web - Carrito de golf", nota: "Llenó una renta de carrito de golf en Tulum" },
  "golf": { origen: "Web - Golf", nota: "Llenó una reserva de tee time" },
  "cart": { origen: "Web - Carrito de compras", nota: "Llenó el checkout del carrito" },
  "member": { origen: "Web - Margea Members", nota: "Se registró en Margea Members" },
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });

const text = (value: unknown, max = 200) => String(value ?? "").trim().slice(0, max);
// Bot sign-ups use one long word with random capitals ("bPYiGuNHipNltKXecJm").
const isGibberish = (name: string) =>
  name.split(/\s+/).some((word) => word.length >= 14 && (word.match(/[a-z][A-Z]/g) || []).length >= 4);
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

async function fromPayment(sessionId: string) {
  const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${Deno.env.get("STRIPE_SECRET_KEY")}` },
  });
  if (!res.ok) {
    console.error("Stripe session not found:", res.status);
    return false;
  }
  const session = safeInput(await res.json());
  if (session.payment_status !== "paid") return false;
  const m = session.metadata || {};
  const email = text(m.guestEmail || m.email || session.customer_details?.email, 254);
  if (!isEmail(email)) return false;
  const flights = [[m.airline, m.flight_number].filter(Boolean).join(" "), m.return_flight_number].filter(Boolean);
  const what = m.pickup_address
    ? `Transporte${flights.length ? `, vuelo ${flights.join(" / regreso ")}` : ""}, ${m.time || ""}, ${m.pickup_address} → ${m.dropoff_address || ""}`
    : m.tour_title || m.propertyTitle || "";
  return await saveClient({
    nombre: text(m.guestName || m.full_name || session.customer_details?.name || "Cliente web"),
    email,
    telefono: text(m.guestPhone || m.whatsapp_e164 || m.phone || session.customer_details?.phone, 40),
    origen: "Web - Pago en línea",
    notas: `Pagó en la página${what ? `: ${what}` : ""}${m.date ? `, ${m.date}` : ""}.`,
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const data = safeInput(await req.json());
    if (typeof data?.stripe_session_id === "string" && data.stripe_session_id.startsWith("cs_")) {
      return json({ success: await fromPayment(data.stripe_session_id) });
    }

    const form = FORMS[String(data?.form)];
    const nombre = text(data?.nombre);
    const email = text(data?.email, 254);
    if (!form || !nombre || !isEmail(email)) return json({ error: "Invalid data" }, 400);

    if (isGibberish(nombre)) return json({ success: false, skipped: true });

    const detalle = text(data.detalle, 440);
    const saved = await saveClient({
      nombre,
      email,
      telefono: text(data.telefono, 40),
      propiedad: text(data.propiedad),
      check_in: text(data.check_in, 10),
      check_out: text(data.check_out, 10),
      personas: data.personas,
      origen: form.origen,
      notas: `${form.nota}${detalle ? `: ${detalle}` : ""}.`,
    });
    return json({ success: saved }, saved ? 200 : 502);
  } catch (error) {
    console.error("web-client-register error:", error);
    return json({ error: "Could not register the client" }, 500);
  }
});

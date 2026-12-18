import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/**
 * Detour Golf Cart Hire (Tulum) — own Stripe checkout (Santiago, 18 Dec 2026).
 * Public prices MXN from the provider price list; season price is calculated
 * HERE on the server, never trusted from the client. The refundable security
 * deposit is informative only: it is paid on delivery, never charged online.
 *
 * CHARGE MODE: set the DETOUR_CHARGE_MODE secret to "full" (charge the total
 * rental) or "deposit50" (50% advance, balance on delivery) once Santiago
 * decides. Without it this function refuses to charge — no invented amount.
 * Keep in sync with DETOUR_CHARGE_MODE in src/components/DetourGolfCartSection.tsx.
 */

type Season = "low" | "medium" | "high";
type Mode = "day" | "sixHours";

const PRICES: Record<Season, { day: number; sixHours: number; depositDay: number; depositSixHours: number }> = {
  low: { day: 1000, sixHours: 600, depositDay: 1500, depositSixHours: 1500 },
  medium: { day: 2000, sixHours: 1000, depositDay: 1500, depositSixHours: 500 },
  high: { day: 3000, sixHours: 1500, depositDay: 1500, depositSixHours: 1500 },
};
const EXTRAS = { defensePerDay: 300, additionalDriverPerDay: 200, hotelDropoff: 500, under21: 200 };

interface DetourCheckoutRequest {
  mode: Mode;
  date: string; // yyyy-MM-dd
  days?: number;
  season?: Season; // low/medium only; high is derived from the date
  extras?: {
    defense?: boolean;
    additionalDriver?: boolean;
    hotelDropoff?: boolean;
    under21?: boolean;
  };
  driverName: string;
  driverEmail: string;
  driverPhone?: string;
  hotel?: string;
  language?: string;
}

const isHighSeason = (dateStr: string) => {
  const [, m, d] = dateStr.split("-").map(Number);
  return (m === 12 && d >= 20) || (m === 1 && d <= 10);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const chargeMode = (Deno.env.get("DETOUR_CHARGE_MODE") || "").trim();
    if (chargeMode !== "full" && chargeMode !== "deposit50") {
      throw new Error("Detour checkout charge mode is not configured yet");
    }

    const body: DetourCheckoutRequest = await req.json();
    if (!body.date || !body.driverName || !body.driverEmail) {
      throw new Error("Missing required fields");
    }
    const mode: Mode = body.mode === "sixHours" ? "sixHours" : "day";
    const days = mode === "day" ? Math.min(60, Math.max(1, Math.floor(body.days || 1))) : 1;

    // High season (Dec 20 – Jan 10) is derived from the date on the server.
    // Low/medium have no published date ranges in the provider list, so the
    // client's choice is accepted and confirmed with the provider.
    const season: Season = isHighSeason(body.date)
      ? "high"
      : body.season === "medium"
        ? "medium"
        : "low";

    const p = PRICES[season];
    const baseMxn = mode === "day" ? p.day * days : p.sixHours;
    const extras = body.extras || {};
    const extrasMxn =
      (extras.defense ? EXTRAS.defensePerDay * days : 0) +
      (extras.additionalDriver ? EXTRAS.additionalDriverPerDay * days : 0) +
      (extras.hotelDropoff ? EXTRAS.hotelDropoff : 0) +
      (extras.under21 ? EXTRAS.under21 : 0);
    const totalMxn = baseMxn + extrasMxn;
    const securityDepositMxn = mode === "day" ? p.depositDay : p.depositSixHours;
    const chargeMxn = chargeMode === "full" ? totalMxn : Math.round(totalMxn / 2);
    const balanceDueMxn = totalMxn - chargeMxn;

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    const customers = await stripe.customers.list({ email: body.driverEmail, limit: 1 });
    let customerId: string | undefined;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    } else {
      const customer = await stripe.customers.create({
        email: body.driverEmail,
        name: body.driverName,
        phone: body.driverPhone,
      });
      customerId = customer.id;
    }

    const extrasLabel = [
      extras.defense ? "seguro de defensa" : "",
      extras.additionalDriver ? "conductor adicional" : "",
      extras.hotelDropoff ? "drop-off en hotel" : "",
      extras.under21 ? "conductor menor de 21" : "",
    ].filter(Boolean).join(", ");

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "mxn",
            product_data: {
              name: chargeMode === "full"
                ? "Renta carrito de golf Detour — Tulum"
                : "Anticipo 50% — Carrito de golf Detour, Tulum",
              description:
                `${mode === "day" ? `${days} día(s)` : "6 horas"} · ${body.date} · temporada ${season}` +
                `${extrasLabel ? ` · Extras: ${extrasLabel}` : ""}` +
                ` | Total $${totalMxn.toLocaleString("es-MX")} MXN` +
                `${balanceDueMxn > 0 ? ` | Saldo a la entrega: $${balanceDueMxn.toLocaleString("es-MX")} MXN` : ""}` +
                ` + depósito en garantía reembolsable $${securityDepositMxn.toLocaleString("es-MX")} MXN a la entrega`,
            },
            unit_amount: chargeMxn * 100,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${req.headers.get("origin") || "https://margeatravel.com"}/activities/car-rentals?detour=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get("origin") || "https://margeatravel.com"}/activities/car-rentals`,
      metadata: {
        kind: "detour-golf-cart",
        chargeMode,
        mode,
        date: body.date,
        days: days.toString(),
        season,
        extras: extrasLabel,
        totalMxn: totalMxn.toString(),
        chargeMxn: chargeMxn.toString(),
        balanceDueMxn: balanceDueMxn.toString(),
        securityDepositMxn: securityDepositMxn.toString(),
        driverName: body.driverName,
        driverEmail: body.driverEmail,
        driverPhone: body.driverPhone || "",
        hotel: body.hotel || "",
        language: body.language || "",
      },
    });

    console.log("Detour checkout session created:", session.id, mode, season, days, "charge", chargeMxn, "MXN");

    return new Response(JSON.stringify({ url: session.url, sessionId: session.id, totalMxn, chargeMxn, balanceDueMxn, securityDepositMxn, season }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Error in create-detour-checkout:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

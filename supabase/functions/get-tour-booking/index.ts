// What the "payment received" page shows: the tours paid in one Stripe session.
// The session id only reaches the guest who paid. No name, email or phone is returned.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...corsHeaders } });

function itemsFrom(m: Record<string, string>) {
  const cart = Object.keys(m).filter((k) => /^item_\d+$/.test(k))
    .sort((a, b) => Number(a.slice(5)) - Number(b.slice(5)));
  if (cart.length) {
    return cart.map((k) => {
      const x = JSON.parse(m[k]);
      return { title: x.t, variant: x.v, date: x.d, time: x.h, adults: Number(x.a) || 0, children: Number(x.c) || 0 };
    });
  }
  if (!m.tour_title) return [];
  return [{
    title: m.tour_title, variant: m.variant_title || "", date: m.date || "", time: m.time || "",
    adults: Number(m.adults) || 0, children: Number(m.children) || 0,
  }];
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { sessionId } = await req.json();
    if (typeof sessionId !== "string" || !/^cs_[A-Za-z0-9_]{10,200}$/.test(sessionId)) {
      return json({ error: "Invalid session" }, 400);
    }
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { apiVersion: "2023-10-16" });
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const items = itemsFrom((session.metadata || {}) as Record<string, string>);
    if (!items.length) return json({ error: "Not a tour booking" }, 404);
    return json({
      paid: session.payment_status === "paid",
      total: (session.amount_total || 0) / 100,
      currency: (session.currency || "usd").toUpperCase(),
      items,
    });
  } catch (e) {
    console.error("[get-tour-booking]", (e as Error).message);
    return json({ error: "Booking not found" }, 404);
  }
});

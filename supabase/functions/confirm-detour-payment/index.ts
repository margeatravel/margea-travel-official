import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { Resend } from "https://esm.sh/resend@4.0.0";
import { detourSplit } from "../_shared/providers.ts";

/**
 * Detour Golf Cart Hire (Tulum) — post-payment confirmation (Santiago,
 * 18 Dec 2026). Called by the return page (?detour=success&session_id=...).
 * Verifies the Stripe session is paid and is a Detour session, records the
 * booking in detour_bookings (idempotent by stripe_session_id: reloading
 * the page never duplicates nor re-sends emails) and emails Margea + the
 * client. Status stays "pending" until availability is confirmed with
 * Detour. Provider phone goes ONLY in the internal admin email.
 * Margea keeps 10% of the rental after the 5% Stripe fee; Detour gets the
 * rest (Santiago, 22 Dec 2026). See detourSplit.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const PROVIDER_PHONE_INTERNAL = "+52 984 134 4499"; // admin email only, never to client

const randomRef = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const arr = new Uint8Array(6);
  crypto.getRandomValues(arr);
  for (const b of arr) out += chars[b % chars.length];
  return `DETOUR-${out}`;
};

const money = (n: number) => `$${Number(n).toLocaleString("es-MX", { maximumFractionDigits: 2 })} MXN`;
const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status,
  });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { sessionId } = await req.json();
    if (!sessionId) return json({ error: "Missing sessionId" }, 400);

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const md = session.metadata || {};
    if (md.kind !== "detour-golf-cart") return json({ error: "Not a Detour session" }, 400);
    if (session.payment_status !== "paid") return json({ error: "Payment not completed" }, 402);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const selectCols =
      "confirmation_number, rental_date, mode, days, season, extras, total_mxn, paid_mxn, balance_due_mxn, security_deposit_mxn, status";
    const { data: existing } = await supabase
      .from("detour_bookings")
      .select(selectCols)
      .eq("stripe_session_id", sessionId)
      .maybeSingle();

    if (existing) {
      return json({
        success: true,
        alreadyRecorded: true,
        confirmationNumber: existing.confirmation_number,
        date: existing.rental_date,
        mode: existing.mode,
        days: existing.days,
        season: existing.season,
        extras: existing.extras || "",
        totalMxn: Number(existing.total_mxn),
        paidMxn: Number(existing.paid_mxn),
        balanceDueMxn: Number(existing.balance_due_mxn),
        securityDepositMxn: existing.security_deposit_mxn ? Number(existing.security_deposit_mxn) : null,
        status: existing.status,
      });
    }

    const totalMxn = Number(md.totalMxn || "0");
    const paidMxn = session.amount_total ? session.amount_total / 100 : Number(md.chargeMxn || "0");
    const balanceDueMxn = Number(md.balanceDueMxn || "0");
    const securityDepositMxn = md.securityDepositMxn ? Number(md.securityDepositMxn) : null;
    const days = Math.max(1, parseInt(md.days || "1"));
    const mode = md.mode === "sixHours" ? "sixHours" : "day";

    let confirmationNumber = "";
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = randomRef();
      const { data: clash } = await supabase
        .from("detour_bookings")
        .select("id")
        .eq("confirmation_number", candidate)
        .maybeSingle();
      if (!clash) { confirmationNumber = candidate; break; }
    }
    if (!confirmationNumber) throw new Error("Could not generate a confirmation number");

    const { error: insertError } = await supabase.from("detour_bookings").insert({
      confirmation_number: confirmationNumber,
      driver_name: md.driverName,
      driver_email: md.driverEmail,
      driver_phone: md.driverPhone || null,
      hotel: md.hotel || null,
      language: md.language || null,
      rental_date: md.date,
      mode,
      days,
      season: md.season || "low",
      extras: md.extras || null,
      total_mxn: totalMxn,
      paid_mxn: paidMxn,
      balance_due_mxn: balanceDueMxn,
      security_deposit_mxn: securityDepositMxn,
      stripe_session_id: sessionId,
      stripe_payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : null,
      payment_status: "paid",
      status: "pending",
    });

    if (insertError) {
      // Race: another call recorded it first (unique stripe_session_id).
      const { data: raced } = await supabase
        .from("detour_bookings")
        .select(selectCols)
        .eq("stripe_session_id", sessionId)
        .maybeSingle();
      if (raced) {
        return json({
          success: true,
          alreadyRecorded: true,
          confirmationNumber: raced.confirmation_number,
          date: raced.rental_date,
          mode: raced.mode,
          days: raced.days,
          season: raced.season,
          extras: raced.extras || "",
          totalMxn: Number(raced.total_mxn),
          paidMxn: Number(raced.paid_mxn),
          balanceDueMxn: Number(raced.balance_due_mxn),
          securityDepositMxn: raced.security_deposit_mxn ? Number(raced.security_deposit_mxn) : null,
          status: raced.status,
        });
      }
      throw insertError;
    }

    // Emails: failures must not fail the confirmation.
    try {
      const resend = new Resend(Deno.env.get("RESEND_API_KEY") as string);
      const split = detourSplit(totalMxn, paidMxn);
      const duration = mode === "day" ? `${days} día(s)` : "6 horas";
      const rows = `
        <tr><td style="padding:8px;color:#666">Fecha</td><td style="padding:8px">${esc(md.date)} · ${duration} · temporada ${esc(md.season)}</td></tr>
        ${md.extras ? `<tr><td style="padding:8px;color:#666">Extras</td><td style="padding:8px">${esc(md.extras)}</td></tr>` : ""}
        <tr><td style="padding:8px;color:#666">Total</td><td style="padding:8px">${money(totalMxn)}</td></tr>
        <tr><td style="padding:8px;color:#666">Pagado en línea</td><td style="padding:8px"><strong>${money(paidMxn)}</strong></td></tr>
        ${balanceDueMxn > 0 ? `<tr><td style="padding:8px;color:#666">Saldo a la entrega</td><td style="padding:8px">${money(balanceDueMxn)}</td></tr>` : ""}
        ${securityDepositMxn ? `<tr><td style="padding:8px;color:#666">Depósito reembolsable a la entrega</td><td style="padding:8px">${money(securityDepositMxn)}</td></tr>` : ""}`;

      await resend.emails.send({
        from: "Margea Travel <noreply@margeatravel.com>",
        to: ["admin@margeatravel.com"],
        subject: `🔴 NUEVA RESERVA DETOUR TULUM - ${confirmationNumber} (${md.date})`,
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <h1 style="color:#333">🔴 Nueva reserva Detour (carrito Tulum)</h1>
          <p style="padding:12px;background:#fff3cd;border-left:4px solid #ffc107"><strong>Acción pendiente:</strong>
          confirma disponibilidad con Detour Golf Cart Hire (WhatsApp ${PROVIDER_PHONE_INTERNAL}). La reserva ya se le avisó por correo.
          Si no hay carrito, reembolsa por Stripe y marca la reserva cancelada.</p>
          <p><strong>Conductor:</strong> ${esc(md.driverName)} · ${esc(md.driverEmail)}${md.driverPhone ? ` · ${esc(md.driverPhone)}` : ""}${md.hotel ? ` · Hotel: ${esc(md.hotel)}` : ""}</p>
          <table style="width:100%;border-collapse:collapse;background:#f8f9fa">${rows}
            <tr><td style="padding:8px;color:#666">Neto a Detour</td><td style="padding:8px"><strong>${money(split.net)}</strong></td></tr>
            <tr><td style="padding:8px;color:#666">Comisión de Stripe (5%)</td><td style="padding:8px">${money(split.stripe)}</td></tr>
            <tr><td style="padding:8px;color:#666">Ganancia de Margea (10%)</td><td style="padding:8px">${money(split.profit)}</td></tr>
          </table>
          <p><strong>Referencia:</strong> ${confirmationNumber} · Estado: pendiente de confirmación con Detour</p>
        </div>`,
        headers: { "X-Priority": "1", Importance: "High" },
      });

      const es = (md.language || "es") !== "en";
      await resend.emails.send({
        from: "Margea <noreply@margeatravel.com>",
        to: [md.driverEmail],
        subject: es
          ? `Tu reserva de carrito en Tulum ${confirmationNumber}`
          : `Your Tulum golf cart booking ${confirmationNumber}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <h1 style="color:#333">${es ? "¡Pago recibido!" : "Payment received!"}</h1>
          <p>${es
            ? `Gracias, ${esc(md.driverName)}. Recibimos tu pago para el carrito Detour Four en Tulum. Estamos confirmando la disponibilidad y te escribiremos en menos de 24 horas con la confirmación final y la entrega en tu hotel. Si no hubiera carrito disponible, te reembolsamos el pago completo.`
            : `Thank you, ${esc(md.driverName)}. We received your payment for the Detour Four golf cart in Tulum. We are confirming availability and will email you within 24 hours with the final confirmation and hotel delivery. If no cart is available, your payment is refunded in full.`}</p>
          <table style="width:100%;border-collapse:collapse;background:#f8f9fa">${rows}</table>
          <p><strong>${es ? "Tu referencia" : "Your reference"}:</strong> ${confirmationNumber}</p>
          <p>${es ? "Horario de entrega/recogida: 08:00–20:00 en tu hotel en Tulum. Conductor mayor de 21 años con licencia vigente." : "Delivery/pickup hours: 08:00–20:00 at your hotel in Tulum. Driver 21+ with a valid license."}</p>
          <p>${es ? "¿Dudas?" : "Questions?"} admin@margeatravel.com · +52 998 233 4867</p>
        </div>`,
      });
    } catch (emailError) {
      console.error("Detour email error (booking already recorded):", emailError);
    }

    return json({
      success: true,
      confirmationNumber,
      date: md.date,
      mode,
      days,
      season: md.season,
      extras: md.extras || "",
      totalMxn,
      paidMxn,
      balanceDueMxn,
      securityDepositMxn,
      status: "pending",
    });
  } catch (error) {
    console.error("Error in confirm-detour-payment:", error);
    return json({ error: error instanceof Error ? error.message : "An unknown error occurred" }, 500);
  }
});

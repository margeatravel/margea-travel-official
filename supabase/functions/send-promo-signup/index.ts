import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });

const clean = (value: unknown, max = 100) =>
  String(value ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);

const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data = await req.json();
    const firstName = clean(data.firstName);
    const email = clean(data.email, 254);
    const tag = clean(data.tag);

    if (!firstName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "Name and a valid email are required" }, 400);
    }

    // Guest email first: Resend returns { error } instead of throwing, so check it
    const guest = await resend.emails.send({
      from: "Margea <noreply@margeatravel.com>",
      replyTo: "admin@margeatravel.com",
      to: [email],
      subject: "Your Exclusive 20% Airport Transfer Discount",
      html: `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #333;">
          <div style="text-align: center; padding: 30px 0; border-bottom: 2px solid #D4AF37;">
            <h1 style="color: #001F3F; margin: 0; font-size: 28px; font-weight: normal;">Welcome to Margea, ${esc(firstName)}!</h1>
          </div>
          <div style="padding: 30px 20px;">
            <p style="font-size: 16px; line-height: 1.6;">Thank you for signing up. We are delighted to offer you an exclusive discount on airport transportation for your upcoming trip to the Riviera Maya.</p>
            <div style="background-color: #001F3F; color: white; padding: 35px; border-radius: 8px; margin: 25px 0; text-align: center;">
              <p style="margin: 0; font-size: 13px; text-transform: uppercase; letter-spacing: 2px;">Your Exclusive Promo Code</p>
              <p style="margin: 15px 0; font-size: 36px; font-weight: bold; color: #D4AF37; letter-spacing: 3px;">TRANSFER20</p>
              <p style="margin: 0; font-size: 16px;">Save 20% on Airport Transportation</p>
            </div>
            <h3 style="color: #001F3F; font-size: 18px;">How to Redeem Your Discount</h3>
            <ol style="font-size: 15px; line-height: 1.8; padding-left: 20px;">
              <li>Book your stay with Margea</li>
              <li>Request airport transportation when confirming your reservation</li>
              <li>Mention code <strong style="color: #001F3F;">TRANSFER20</strong> to receive your discount</li>
            </ol>
            <p style="font-size: 15px; line-height: 1.6;">Questions? Just reply to this email or message us on WhatsApp.</p>
          </div>
          <div style="border-top: 1px solid #eee; padding: 25px 20px; text-align: center; font-size: 14px; line-height: 1.8;">
            <strong>The Margea Team</strong><br>
            <a href="mailto:admin@margeatravel.com" style="color: #001F3F;">admin@margeatravel.com</a><br>
            <a href="https://wa.me/5219982334867" style="color: #001F3F;">WhatsApp +52 998 233 4867</a><br>
            <a href="https://www.instagram.com/margeatravel/" style="color: #001F3F;">@margeatravel</a>
          </div>
        </div>
      `,
    });
    if (guest.error) console.error("Guest promo email failed:", guest.error);

    // Always tell the team, including whether the guest got the code
    const admin = await resend.emails.send({
      from: "Margea Promo <noreply@margeatravel.com>",
      replyTo: email,
      to: ["admin@margeatravel.com"],
      subject: `🎉 NEW PROMO SIGNUP - ${firstName} - Airport Transfer 20%`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #001F3F;">New Promo Popup Signup</h1>
          <p><strong>Name:</strong> ${esc(firstName)}</p>
          <p><strong>Email:</strong> ${esc(email)}</p>
          <p><strong>Campaign:</strong> ${esc(tag)}</p>
          <p><strong>Code email:</strong> ${guest.error ? "NOT SENT - please send TRANSFER20 by hand" : "Sent (TRANSFER20)"}</p>
          <p><strong>Submitted:</strong> ${new Date().toLocaleString("en-US", { timeZone: "America/Cancun" })}</p>
        </div>
      `,
    });
    if (admin.error) console.error("Admin promo email failed:", admin.error);

    if (guest.error) return json({ error: "Could not send the code email" }, 502);
    return json({ success: true });
  } catch (error) {
    console.error("Error in send-promo-signup function:", error);
    return json({ error: "Could not process the signup" }, 500);
  }
});

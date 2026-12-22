// Shared by every website form: sends from the verified margeatravel.com domain,
// reports failed sends, and adds the guest to CRM > Clientes in Margea Operaciones.
const ADMIN = "admin@margeatravel.com";
const CRM_BASE = Deno.env.get("CRM_FUNCTIONS_URL") ||
  "https://togmuxhqyfiozxciwcwf.supabase.co/functions/v1";

/** Removes < and > from every string: these values are placed inside email HTML. */
export function safeInput<T>(value: T): T {
  if (typeof value === "string") return value.replace(/[<>]/g, "") as T;
  if (Array.isArray(value)) return value.map(safeInput) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, safeInput(v)])) as T;
  }
  return value;
}

export interface FormEmail {
  from: string; // display name only, e.g. "Margea Golf"
  to: string[];
  replyTo?: string;
  subject: string;
  html: string;
  headers?: Record<string, string>;
}

/** Same result shape as the Resend SDK: { data, error }. Never throws. */
export async function sendFormEmail(mail: FormEmail) {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${mail.from} <noreply@margeatravel.com>`,
        to: mail.to,
        reply_to: mail.replyTo || ADMIN,
        subject: mail.subject.replace(/[\r\n]+/g, " "),
        html: mail.html,
        headers: mail.headers,
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error("Form email failed:", res.status, body);
      return { data: null, error: body as unknown };
    }
    return { data: body as { id: string }, error: null };
  } catch (error) {
    console.error("Form email failed:", error);
    return { data: null, error: error as unknown };
  }
}

const isDate = (v?: string | null) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));

export interface FormClient {
  nombre: string;
  email: string;
  telefono?: string | null;
  origen: string;
  notas?: string; // never amounts: CRM notes feed WhatsApp messages
  check_in?: string | null;
  check_out?: string | null;
  personas?: number | string | null;
  propiedad?: string | null;
}

/** Existing clients (same email) only get their empty fields filled. Never throws. */
export async function saveClient(c: FormClient): Promise<boolean> {
  const key = Deno.env.get("CRM_AGENT_KEY");
  if (!key) {
    console.error("CRM_AGENT_KEY is not configured: client not saved to the CRM");
    return false;
  }
  const checkIn = isDate(c.check_in) ? c.check_in! : "";
  const checkOut = isDate(c.check_out) && (!checkIn || c.check_out! >= checkIn) ? c.check_out! : "";
  const people = Number(c.personas);
  try {
    const res = await fetch(`${CRM_BASE}/agent-upsert-client`, {
      method: "POST",
      headers: { "x-agent-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: c.nombre,
        email: c.email,
        telefono: c.telefono || "",
        origen: c.origen,
        notas: (c.notas || "").slice(0, 500),
        propiedad: c.propiedad || "",
        check_in: checkIn,
        check_out: checkOut,
        personas: Number.isInteger(people) && people > 0 ? people : "",
      }),
    });
    if (!res.ok) console.error("CRM client not saved:", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("CRM client not saved:", error);
    return false;
  }
}

/** Line for the internal email so the team knows whether anything needs doing by hand. */
export const crmLine = (saved: boolean) =>
  `<p style="font-family: Arial, sans-serif; font-size: 13px;"><strong>CRM Clientes:</strong> ${
    saved ? "registrado" : "NO se registró, agregar a mano"
  }</p>`;

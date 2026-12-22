import { supabase } from "@/integrations/supabase/client";

export type ClientForm =
  | "stay" | "tour" | "transport" | "flight" | "car" | "golf-cart" | "golf" | "cart" | "member";

interface ClientData {
  nombre: string;
  email?: string | null;
  telefono?: string | null;
  propiedad?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  personas?: number | null;
  /** Short description of what they asked for. Never amounts. */
  detalle?: string | null;
}

/**
 * Adds whoever fills a form to CRM > Clientes in Margea Operaciones, even if
 * they don't finish paying. Runs in the background: it never blocks or breaks
 * a booking. Forms that send an email register the client in their own function.
 */
export function registerClient(form: ClientForm, data: ClientData): void {
  if (!data.email?.trim() || !data.nombre?.trim()) return;
  void supabase.functions
    .invoke("web-client-register", { body: { form, ...data } })
    .catch((error) => console.error("Client not registered:", error));
}

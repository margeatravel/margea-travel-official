import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type AdminGateState = "checking" | "admin" | "denied";

/**
 * Guards internal tools (calendar links, etc.): only signed-in admins get in.
 * Visitors without a session are sent to the login page and come back afterwards.
 * The database enforces the same rule (RLS), this only keeps the page itself closed.
 */
export function useAdminGate(redirectPath: string): AdminGateState {
  const navigate = useNavigate();
  const [state, setState] = useState<AdminGateState>("checking");

  useEffect(() => {
    let cancelled = false;

    const verify = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (cancelled) return;

      if (!session?.user) {
        navigate(`/members/login?redirect=${encodeURIComponent(redirectPath)}`, { replace: true });
        return;
      }

      const { data: roleData, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (cancelled) return;
      setState(!error && roleData ? "admin" : "denied");
    };

    verify();
    return () => {
      cancelled = true;
    };
  }, [navigate, redirectPath]);

  return state;
}

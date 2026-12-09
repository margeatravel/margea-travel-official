import { useEffect, useState } from "react";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";

// Seasonal prices that apply tonight, keyed by property id.
// Loaded once per page view and shared by every card that asks for it.
let tonightPricesPromise: Promise<Map<string, number>> | null = null;

function loadTonightPrices(): Promise<Map<string, number>> {
  if (!tonightPricesPromise) {
    const today = format(new Date(), "yyyy-MM-dd");
    tonightPricesPromise = (async () => {
      const prices = new Map<string, number>();
      const { data, error } = await supabase
        .from("seasonal_pricing")
        .select("property_id, price_modifier")
        .lte("start_date", today)
        .gte("end_date", today);
      if (error) {
        console.error("Error fetching tonight's seasonal prices:", error);
        tonightPricesPromise = null;
        return prices;
      }
      for (const row of data || []) {
        prices.set(row.property_id, Number(row.price_modifier));
      }
      return prices;
    })();
  }
  return tonightPricesPromise;
}

/**
 * Returns the nightly price that applies today: the seasonal price when a
 * season covers today, otherwise the property's base price.
 */
export function useCurrentNightlyPrice(propertyId: string, basePrice: number, enabled = true): number {
  const [price, setPrice] = useState(basePrice);

  useEffect(() => {
    setPrice(basePrice);
    if (!enabled || !propertyId || basePrice <= 0) return;
    let cancelled = false;
    loadTonightPrices().then((prices) => {
      const seasonal = prices.get(propertyId);
      if (!cancelled && seasonal && seasonal > 0) setPrice(seasonal);
    });
    return () => {
      cancelled = true;
    };
  }, [propertyId, basePrice, enabled]);

  return price;
}

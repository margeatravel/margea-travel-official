import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";

// Holds the contextual WhatsApp message for the page being viewed
// (e.g. the tour or stay the visitor is looking at). Detail pages set it
// when their data loads; the floating WhatsApp button reads it. When no
// page sets a message, the button falls back to a route-based default.
interface WhatsAppContextType {
  message: string | null;
  setMessage: (message: string | null) => void;
}

const WhatsAppContext = createContext<WhatsAppContextType | undefined>(undefined);

export function WhatsAppProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const set = useCallback((m: string | null) => setMessage(m), []);
  return (
    <WhatsAppContext.Provider value={{ message, setMessage: set }}>
      {children}
    </WhatsAppContext.Provider>
  );
}

export function useWhatsAppMessage() {
  const ctx = useContext(WhatsAppContext);
  if (!ctx) throw new Error("useWhatsAppMessage must be used within WhatsAppProvider");
  return ctx;
}

// Sets the contextual WhatsApp message while the component is mounted and
// clears it on unmount, so navigating away never leaves a stale message.
export function useSetWhatsAppMessage(message: string | null) {
  const { setMessage } = useWhatsAppMessage();
  useEffect(() => {
    if (message) setMessage(message);
    return () => setMessage(null);
  }, [message, setMessage]);
}

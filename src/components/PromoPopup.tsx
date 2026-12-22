import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
} from "@/components/ui/dialog";
import { useLanguage } from "@/components/LanguageToggle";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const STORAGE_KEY = "margea_promo_popup_dismissed";
const DISMISS_DURATION_DAYS = 30;

const translations = {
  en: {
    title: "20% off your airport transfer",
    subtitle: "When you book with us. We'll email you the code.",
    name: "Your name",
    email: "Your email",
    cta: "Get my 20% off",
    sending: "Sending...",
    nameError: "Please enter your name",
    emailError: "Please enter a valid email",
    thanks: "Thank you!",
    thanksDesc: "We will contact you shortly to arrange your airport transfer.",
  },
  es: {
    title: "20% de descuento en tu traslado al aeropuerto",
    subtitle: "Al reservar con nosotros. Te mandamos el código por correo.",
    name: "Tu nombre",
    email: "Tu correo",
    cta: "Quiero mi 20%",
    sending: "Enviando...",
    nameError: "Escribe tu nombre",
    emailError: "Escribe un correo válido",
    thanks: "¡Gracias!",
    thanksDesc: "Te contactaremos pronto para coordinar tu traslado.",
  },
};

interface PromoPopupProps {
  /** Delay in milliseconds before showing the popup (default: 25000ms) */
  showDelay?: number;
}

export const PromoPopup = ({ showDelay = 25000 }: PromoPopupProps) => {
  const { language } = useLanguage();
  const t = translations[language];
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    email: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    // Check if popup was dismissed within the last 30 days
    const dismissedAt = localStorage.getItem(STORAGE_KEY);
    if (dismissedAt) {
      const dismissedDate = new Date(dismissedAt);
      const now = new Date();
      const daysSinceDismissed = (now.getTime() - dismissedDate.getTime()) / (1000 * 60 * 60 * 24);
      
      if (daysSinceDismissed < DISMISS_DURATION_DAYS) {
        return; // Don't show popup
      }
    }

    // Show popup after delay
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, showDelay);

    return () => clearTimeout(timer);
  }, [showDelay]);

  const handleClose = () => {
    setIsOpen(false);
    // Store dismissal time
    localStorage.setItem(STORAGE_KEY, new Date().toISOString());
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.firstName.trim()) newErrors.firstName = t.nameError;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = t.emailError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      // Prepare data with UTM tracking and timestamp
      const subscriptionData = {
        firstName: formData.firstName,
        lastName: "",
        email: formData.email,
        phone: "Not provided",
        checkIn: "",
        timestamp: new Date().toISOString(),
        tag: "Airport_Transfer_20pct_2025",
        utm_source: "popup",
        utm_campaign: "airport_transfer",
      };
      
      // Send to edge function
      const { data, error } = await supabase.functions.invoke('send-promo-signup', {
        body: subscriptionData,
      });

      if (error) throw error;
      
      setShowSuccess(true);
      
      // Store dismissal and close after 2 seconds
      localStorage.setItem(STORAGE_KEY, new Date().toISOString());
      setTimeout(() => {
        setIsOpen(false);
      }, 2000);
      
    } catch (error) {
      console.error("Subscription error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const inputStyles = "w-full bg-white/10 border-promo-gold/40 text-white placeholder:text-white/60 focus:border-promo-gold focus:ring-promo-gold/20 h-10";

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[9997] bg-black/15"
          onClick={handleClose}
        />
      )}
      <Dialog open={isOpen} onOpenChange={setIsOpen} modal={false}>
        <DialogContent 
          className="fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] z-[9998] w-[95vw] max-w-[420px] p-0 border-none bg-transparent shadow-none gap-0"
          onPointerDownOutside={handleClose}
          onEscapeKeyDown={handleClose}
        >
        <div className="relative bg-promo-navy rounded-xl p-6 md:p-8">
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-promo-gold hover:text-promo-gold/80 transition-colors z-10"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
          
          {showSuccess ? (
            <div className="text-center py-6">
              <h2 className="text-xl md:text-2xl font-serif text-white mb-3">
                {t.thanks}
              </h2>
              <p className="text-white/90">
                {t.thanksDesc}
              </p>
            </div>
          ) : (
            <>
              {/* Headline */}
              <h2 className="text-xl md:text-2xl font-serif text-white text-center mb-2 pr-8">
                {t.title}
              </h2>
              
              {/* Subheader */}
              <p className="text-white/80 text-center text-sm mb-6">
                {t.subtitle}
              </p>
              
              {/* Two fields only: phone and dates are asked when arranging the transfer */}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <Input
                    type="text"
                    autoComplete="given-name"
                    placeholder={t.name}
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    className={inputStyles}
                  />
                  {errors.firstName && <p className="text-promo-coral text-xs mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder={t.email}
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className={inputStyles}
                  />
                  {errors.email && <p className="text-promo-coral text-xs mt-1">{errors.email}</p>}
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 bg-promo-coral hover:bg-promo-coral/90 text-white font-semibold"
                >
                  {isSubmitting ? t.sending : t.cta}
                </Button>
              </form>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
};

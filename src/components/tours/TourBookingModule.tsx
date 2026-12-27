import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Calendar as CalendarIcon, Clock, ShoppingCart } from "lucide-react";
import { format, addDays } from "date-fns";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { PhoneInputWithCountry } from "@/components/PhoneInputWithCountry";
import { useLanguage } from "@/components/LanguageToggle";
import { registerClient } from "@/lib/register-client";
import { ParticipantCounter } from "./ParticipantCounter";
import { MobileBookingBar } from "./MobileBookingBar";
import { TourBookingSummary } from "./TourBookingSummary";
import { TourPricing, TourVariantPricing, getVariantAdultPriceForDate } from "@/data/toursPricing";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useBokunAvailability } from "@/hooks/useBokunAvailability";
import { BokunAvailabilityDisplay, isSlotAvailable, slotLabel } from "./BokunAvailabilityDisplay";
import { useCart } from "@/contexts/CartContext";

interface TourBookingModuleProps {
  tourId: string;
  tourTitle: string;
  variants: TourVariantPricing[];
  timeSlots: string[];
  currency: "USD" | "MXN";
  defaultVariantId?: string;
  onVariantChange?: (variantId: string) => void;
  bokunExperienceId?: string;
  seasonMonths?: number[];
  seasonNote?: string;
  closedWeekdays?: number[];
  adultAgeLabel?: string;
  childAgeLabel?: string;
  unit?: TourPricing["unit"];
  payOnSite?: TourPricing["payOnSite"];
}

export function TourBookingModule({
  tourId,
  tourTitle,
  variants,
  timeSlots,
  currency,
  defaultVariantId,
  onVariantChange,
  bokunExperienceId,
  seasonMonths,
  seasonNote,
  closedWeekdays,
  adultAgeLabel,
  childAgeLabel,
  unit,
  payOnSite,
}: TourBookingModuleProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Initialize state from URL params for persistence
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    searchParams.get("variant") || defaultVariantId || variants[0]?.id || ""
  );
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(() => {
    const dateParam = searchParams.get("date");
    if (!dateParam) return undefined;
    // Parse as a local date: new Date("yyyy-MM-dd") is UTC and lands on the previous day in Cancún
    const parsed = new Date(`${dateParam.slice(0, 10)}T00:00:00`);
    return isNaN(parsed.getTime()) ? undefined : parsed;
  });
  const [selectedTime, setSelectedTime] = useState<string | null>(
    // A single departure time is preselected so guests don't have to tap the only option
    searchParams.get("time") || (!bokunExperienceId && timeSlots.length === 1 ? timeSlots[0] : null)
  );
  const [adults, setAdults] = useState<number>(() => {
    const adultsParam = searchParams.get("adults");
    return adultsParam ? parseInt(adultsParam, 10) : 1;
  });
  const [children, setChildren] = useState<number>(() => {
    const childrenParam = searchParams.get("children");
    return childrenParam ? parseInt(childrenParam, 10) : 0;
  });
  const [isLoading, setIsLoading] = useState(false);
  const { language } = useLanguage();
  const es = language === "es";
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const contactReady =
    !!guestName.trim() && !!guestPhone && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [bokunTimeId, setBokunTimeId] = useState<number | null>(null);
  const { addItem } = useCart();
  const moduleRef = useRef<HTMLDivElement>(null);
  const participantsRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState<"date" | "time" | "participants" | "contact" | null>(null);

  // Take the guest to the first missing step instead of leaving a dead button
  const goToMissingStep = () => {
    const step = !selectedDate
      ? "date"
      : !selectedTime
        ? "time"
        : adults === 0 && children === 0
          ? "participants"
          : "contact";
    const target = { date: dateRef, time: timeRef, participants: participantsRef, contact: contactRef }[step].current;
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlight(step);
    window.setTimeout(() => setHighlight(null), 2500);
  };
  const ring = (step: typeof highlight) => (highlight === step ? "ring-2 ring-primary" : "");

  // Bokun real-time availability
  const experienceId =
    variants.find((v) => v.id === selectedVariantId)?.bokunExperienceId ?? bokunExperienceId;
  const useBokun = !!experienceId;
  const { slots: bokunSlots, isLoading: bokunLoading, error: bokunError } = useBokunAvailability({
    experienceId,
    date: selectedDate,
    currency,
    enabled: useBokun,
  });

  // A time picked for another date or Bokun product may not exist here: clear it
  const slotKey = `${experienceId ?? ""}|${selectedDate ? format(selectedDate, "yyyy-MM-dd") : ""}`;
  const lastSlotKey = useRef(slotKey);
  useEffect(() => {
    if (lastSlotKey.current === slotKey) return;
    lastSlotKey.current = slotKey;
    if (useBokun) {
      setSelectedTime(null);
      setBokunTimeId(null);
    }
  }, [slotKey, useBokun]);

  // Once live departures load, keep only a time that really exists (old links can carry
  // another one) and preselect the departure when there is just one
  useEffect(() => {
    if (!useBokun || !selectedDate || bokunLoading) return;
    const open = bokunSlots.filter(isSlotAvailable);
    setSelectedTime((current) => {
      const slot =
        open.find((s) => slotLabel(s.startTime) === current) ?? (open.length === 1 ? open[0] : undefined);
      setBokunTimeId(slot?.startTimeId ?? null);
      return slot ? slotLabel(slot.startTime) : null;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bokunSlots, bokunLoading, bokunError]);

  const baseVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];
  // Day-of-week pricing: the price follows the selected date when the variant defines weekdayPrices
  const datePrice = baseVariant ? getVariantAdultPriceForDate(baseVariant, selectedDate) : null;
  const selectedVariant = baseVariant
    ? { ...baseVariant, adultPrice: datePrice ?? baseVariant.adultPrice }
    : baseVariant;
  const hasWeekdayPricing = variants.some((v) => !!v.weekdayPrices);
  const isDateUnavailable = (date: Date, variant: TourVariantPricing | undefined = baseVariant) =>
    (!!closedWeekdays?.length && closedWeekdays.includes(date.getDay())) ||
    (!!variant && getVariantAdultPriceForDate(variant, date) === null);
  const hasChildPricing = selectedVariant?.childPrice !== null;

  // Update URL params when selections change (for state persistence)
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedVariantId) params.set("variant", selectedVariantId);
    if (selectedDate) params.set("date", format(selectedDate, "yyyy-MM-dd"));
    if (selectedTime) params.set("time", selectedTime);
    if (adults > 0) params.set("adults", adults.toString());
    if (children > 0) params.set("children", children.toString());
    
    setSearchParams(params, { replace: true });
  }, [selectedVariantId, selectedDate, selectedTime, adults, children, setSearchParams]);

  // Notify parent of variant changes
  useEffect(() => {
    if (onVariantChange && selectedVariantId) {
      onVariantChange(selectedVariantId);
    }
  }, [selectedVariantId, onVariantChange]);

  const handlePayNow = async () => {
    if (!selectedDate || !selectedTime || (adults === 0 && children === 0)) {
      goToMissingStep();
      return;
    }
    if (!contactReady) {
      goToMissingStep();
      toast.error(
        es ? "Completa tu nombre, email y teléfono para pagar." : "Please add your name, email and phone to pay."
      );
      return;
    }

    setIsLoading(true);

    try {
      registerClient("tour", {
        nombre: guestName, email: guestEmail, telefono: guestPhone, personas: adults + children,
        detalle: `${tourTitle} (${selectedVariant.title}), ${format(selectedDate, "yyyy-MM-dd")} ${selectedTime}`,
      });

      const { data, error } = await supabase.functions.invoke("create-tour-checkout", {
        body: {
          tourId,
          tourTitle,
          variantId: selectedVariantId,
          variantTitle: selectedVariant.title,
          date: format(selectedDate, "yyyy-MM-dd"),
          time: selectedTime,
          participants: { adults, children },
          currency,
          adultPrice: selectedVariant.adultPrice,
          childPrice: selectedVariant.childPrice,
          returnUrl: window.location.href,
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone,
        },
      });

      if (error) throw error;

      if (data?.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast.error(error.message || "Failed to create checkout session. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!selectedDate || !selectedTime || (adults === 0 && children === 0)) {
      goToMissingStep();
      return;
    }
    addItem({
      tourId,
      tourTitle,
      variantId: selectedVariantId,
      variantTitle: selectedVariant.title,
      date: format(selectedDate, "yyyy-MM-dd"),
      time: selectedTime,
      adults,
      children,
      adultPrice: selectedVariant.adultPrice,
      childPrice: selectedVariant.childPrice,
      currency,
    });
    toast.success("Added to cart!");
  };

  const handleVariantChange = (variantId: string) => {
    setSelectedVariantId(variantId);
    // Reset children if new variant doesn't have child pricing
    const newVariant = variants.find((v) => v.id === variantId);
    // Clear a date the new option is not sold on
    if (selectedDate && newVariant && isDateUnavailable(selectedDate, newVariant)) {
      setSelectedDate(undefined);
    }
    if (newVariant?.childPrice === null && children > 0) {
      setChildren(0);
    }
  };

  return (
    <div ref={moduleRef} className="space-y-6 scroll-mt-24">
      <MobileBookingBar
        tourTitle={tourTitle}
        fromPrice={Math.min(...variants.map((v) => v.adultPrice))}
        currency={currency}
        bookingRef={moduleRef}
        unit={unit}
      />
      {/* Variant Selector - only show if multiple variants */}
      {variants.length > 1 && (
        <Card className="p-4">
          <h3 className="font-semibold mb-3 text-sm">Select Option</h3>
          <RadioGroup
            value={selectedVariantId}
            onValueChange={handleVariantChange}
            className="space-y-2"
          >
            {variants.map((variant) => (
              <div key={variant.id} className="flex items-center space-x-3">
                <RadioGroupItem value={variant.id} id={variant.id} />
                <Label
                  htmlFor={variant.id}
                  className="flex-1 cursor-pointer flex justify-between items-center"
                >
                  <span className="text-sm">{variant.title}</span>
                  <span className="font-semibold text-sm">
                    {variant.weekdayPrices && !selectedDate ? "From " : ""}$
                    {getVariantAdultPriceForDate(variant, selectedDate) ?? variant.adultPrice} {currency}
                    {variant.weekdayPrices && selectedDate && getVariantAdultPriceForDate(variant, selectedDate) === null
                      ? " (not available this day)"
                      : ""}
                  </span>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </Card>
      )}

      {/* Participants */}
      <Card ref={participantsRef} className={cn("p-4 transition-shadow", ring("participants"))}>
        <h3 className="font-semibold mb-3 text-sm">{unit ? unit.many : "Participants"}</h3>
        <div className="divide-y">
          <ParticipantCounter
            label={unit ? unit.many : "Adults"}
            sublabel={unit?.note || adultAgeLabel || "Age 13+"}
            count={adults}
            onIncrement={() => setAdults((p) => Math.min(p + 1, 20))}
            onDecrement={() => setAdults((p) => Math.max(p - 1, 0))}
            min={0}
            max={20}
          />
          {hasChildPricing && (
            <ParticipantCounter
              label="Children"
              sublabel={childAgeLabel || "Age 4-12"}
              count={children}
              onIncrement={() => setChildren((p) => Math.min(p + 1, 10))}
              onDecrement={() => setChildren((p) => Math.max(p - 1, 0))}
              min={0}
              max={10}
            />
          )}
        </div>
      </Card>

      {/* Date Selection */}
      <Card ref={dateRef} className={cn("p-4 transition-shadow", ring("date"))}>
        <h3 className="font-semibold mb-3 text-sm">Select Date</h3>
        {seasonNote && (
          <p className="text-xs text-muted-foreground mb-3">{seasonNote}</p>
        )}
        {hasWeekdayPricing && !seasonNote && (
          <p className="text-xs text-muted-foreground mb-3">Prices vary by day of the week.</p>
        )}
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !selectedDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                setSelectedDate(date);
                setCalendarOpen(false);
              }}
              disabled={(date) =>
                date < addDays(new Date(), 1) ||
                (!!seasonMonths?.length && !seasonMonths.includes(date.getMonth() + 1)) ||
                isDateUnavailable(date)
              }
              initialFocus
              className="pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </Card>

      {/* Time Selection */}
      <Card ref={timeRef} className={cn("p-4 transition-shadow", ring("time"))}>
        <h3 className="font-semibold mb-3 text-sm flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Select Time
        </h3>
        {useBokun && selectedDate ? (
          <BokunAvailabilityDisplay
            slots={bokunSlots}
            isLoading={bokunLoading}
            error={bokunError}
            selectedTimeId={bokunTimeId}
            onSelectTime={(timeId, startTime) => {
              setBokunTimeId(timeId);
              setSelectedTime(startTime);
            }}
          />
        ) : !useBokun ? (
          <div className="grid grid-cols-3 gap-2">
            {timeSlots.map((time) => (
              <Button
                key={time}
                variant={selectedTime === time ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedTime(time)}
                className="text-sm"
              >
                {time}
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Select a date to see available times</p>
        )}
      </Card>

      {/* Contact: asked before paying so the booking never arrives without a phone or email */}
      <Card ref={contactRef} className={cn("p-4 transition-shadow", ring("contact"))}>
        <h3 className="font-semibold mb-3 text-sm">{es ? "Tus datos" : "Your details"}</h3>
        <div className="space-y-3">
          <div>
            <Label htmlFor="tour-name">{es ? "Nombre completo" : "Full name"} *</Label>
            <Input id="tour-name" autoComplete="name" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tour-email">Email *</Label>
            <Input id="tour-email" type="email" autoComplete="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tour-phone">{es ? "Teléfono / WhatsApp" : "Phone / WhatsApp"} *</Label>
            <PhoneInputWithCountry
              id="tour-phone"
              value={guestPhone}
              onChange={(e164, isValid) => setGuestPhone(isValid ? e164 : "")}
            />
          </div>
        </div>
      </Card>

      {/* Booking Summary Ticket */}
      <TourBookingSummary
        tourTitle={tourTitle}
        unit={unit}
        variantTitle={selectedVariant?.title || ""}
        selectedDate={selectedDate || null}
        selectedTime={selectedTime}
        adults={adults}
        children={children}
        adultPrice={selectedVariant?.adultPrice || 0}
        childPrice={selectedVariant?.childPrice}
        currency={currency}
        onPayNow={handlePayNow}
        // The cart adds everything up in USD, so tours priced in MXN are paid on their own
        onAddToCart={currency === "USD" ? handleAddToCart : undefined}
        payOnSite={payOnSite?.[es ? "es" : "en"]}
        isLoading={isLoading}
        contactMissing={!contactReady}
      />
    </div>
  );
}

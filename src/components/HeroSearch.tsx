import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Calendar as CalendarIcon, Users, Search, Home, Compass, Ship, Car, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Language } from "./LanguageToggle";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";
import { allTourCards } from "@/pages/Tours";
import { yachts } from "@/data/yachts-data";
import { supabase } from "@/integrations/supabase/client";
import { isPropertyHidden } from "@/config/hidden-properties";
import { AddressAutocomplete, SelectedPlace } from "@/components/AddressAutocomplete";
import { oneWayTransferPrice, type TransportNavState } from "@/components/CustomRouteSection";

export interface SearchFilters {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

interface HeroSearchProps {
  language: Language;
  onSearch?: (filters: SearchFilters) => void;
}

type Tab = "stays" | "tours" | "yachts" | "transport";

const DESTINATIONS = [
  { value: "akumal", label: "Akumal" },
  { value: "playa-del-carmen", label: "Playa del Carmen" },
  { value: "cancun", label: "Cancún" },
  { value: "tulum", label: "Tulum" },
  { value: "puerto-morelos", label: "Puerto Morelos" },
  { value: "isla-mujeres", label: "Isla Mujeres" },
];

const translations = {
  en: {
    tabs: { stays: "Stays", tours: "Tours", yachts: "Yachts", transport: "Transport" },
    searchPlaceholder: {
      stays: "Destination or property, e.g. Azara",
      tours: "Tour, e.g. Chichén Itzá",
      yachts: "Yacht, e.g. Pershing",
    },
    from: "From, e.g. Cancún Airport",
    to: "To, e.g. Tulum",
    checkIn: "Check-in",
    checkOut: "Check-out",
    date: "Date",
    time: "Time",
    guests: "Guests",
    people: "People",
    hours: "Hours",
    search: "Search",
    typeLabel: { stays: "Stay", tours: "Tour", yachts: "Yacht", transport: "Transport", destination: "Destination" },
    airport: "Cancún Airport",
    airportTransport: "Airport transportation",
    pickYacht: "Pick your yacht",
    pickTour: "Pick your tour",
    pickCity: "Pick a city",
    fromPrice: "From",
    peopleShort: "people",
    book: "Book",
    oneWay: "one way",
    calculatingPrice: "Calculating your price…",
    pickBoth: "Choose your pickup and drop-off from the list to see your price.",
    priceError: "We couldn't calculate this route. Please check both addresses.",
  },
  es: {
    tabs: { stays: "Estancias", tours: "Tours", yachts: "Yates", transport: "Transporte" },
    searchPlaceholder: {
      stays: "Destino o propiedad, ej. Azara",
      tours: "Tour, ej. Chichén Itzá",
      yachts: "Yate, ej. Pershing",
    },
    from: "Origen, ej. Aeropuerto de Cancún",
    to: "Destino, ej. Tulum",
    checkIn: "Entrada",
    checkOut: "Salida",
    date: "Fecha",
    time: "Hora",
    guests: "Huéspedes",
    people: "Personas",
    hours: "Horas",
    search: "Buscar",
    typeLabel: { stays: "Estancia", tours: "Tour", yachts: "Yate", transport: "Transporte", destination: "Destino" },
    airport: "Aeropuerto de Cancún",
    airportTransport: "Transporte al aeropuerto",
    pickYacht: "Escoge tu yate",
    pickTour: "Escoge tu tour",
    pickCity: "Escoge una ciudad",
    fromPrice: "Desde",
    peopleShort: "personas",
    book: "Reservar",
    oneWay: "viaje sencillo",
    calculatingPrice: "Calculando tu precio…",
    pickBoth: "Elige tu origen y destino de la lista para ver tu precio.",
    priceError: "No pudimos calcular esta ruta. Revisa las dos direcciones.",
  },
};

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

interface Suggestion {
  type: "stays" | "tours" | "yachts" | "transport" | "destination";
  label: string;
  sub?: string;
  path: string;
}

const fieldClass =
  "h-10 w-full pl-8 pr-3 text-sm rounded-[4px] font-inter bg-transparent border-0 text-white placeholder:text-white/55 outline-none focus:ring-0 hover:bg-white/[0.22] focus:bg-white/[0.25] transition-all duration-200 ease-out";

export function HeroSearch({ language, onSearch }: HeroSearchProps) {
  const t = translations[language];
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("stays");
  const [query, setQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [singleDate, setSingleDate] = useState<Date | undefined>();
  const [guests, setGuests] = useState(2);
  const [hours, setHours] = useState("4");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [time, setTime] = useState("");
  // Transporte: lugares elegidos de la lista (igual que en la página de transporte) y su precio.
  const [fromPlace, setFromPlace] = useState<SelectedPlace | null>(null);
  const [toPlace, setToPlace] = useState<SelectedPlace | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [priceError, setPriceError] = useState(false);
  const [openSuggestions, setOpenSuggestions] = useState(false);
  const [properties, setProperties] = useState<{ id: string; title: string; location: string }[]>([]);
  const propertiesRequested = useRef(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Catálogo real de propiedades (Supabase), cargado al primer uso del buscador.
  const loadProperties = () => {
    if (propertiesRequested.current) return;
    propertiesRequested.current = true;
    supabase
      .from("properties")
      .select("id,title,location,property_type,unit_type")
      .eq("available", true)
      .is("parent_property_id", null)
      .then(({ data }) => {
        if (data) {
          setProperties(
            data
              .filter((p: any) => !isPropertyHidden({ id: p.id, title: p.title }))
              .map((p: any) => ({ id: p.id, title: p.title, location: p.location || "" }))
          );
        }
      });
  };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpenSuggestions(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Precio de transporte en el home: misma distancia y misma fórmula que el formulario de reserva.
  useEffect(() => {
    setDistanceKm(null);
    setPriceError(false);
    if (!fromPlace || !toPlace) { setCalculating(false); return; }
    let cancelled = false;
    setCalculating(true);
    supabase.functions
      .invoke("calculate-distance", { body: { pickup: fromPlace.formattedAddress, dropoff: toPlace.formattedAddress } })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data || data.error || typeof data.distance_km !== "number") setPriceError(true);
        else setDistanceKm(data.distance_km);
      })
      .catch(() => { if (!cancelled) setPriceError(true); })
      .finally(() => { if (!cancelled) setCalculating(false); });
    return () => { cancelled = true; };
  }, [fromPlace, toPlace]);

  const transportPrice =
    fromPlace && toPlace && distanceKm !== null
      ? oneWayTransferPrice(fromPlace.formattedAddress, toPlace.formattedAddress, distanceKm)
      : null;
  const placeLabel = (p: SelectedPlace) => p.name || p.formattedAddress;

  const dateParams = (target: Tab | "destination" = tab) => {
    const p = new URLSearchParams();
    if (target === "stays" || target === "destination") {
      if (dateRange?.from) p.set("checkIn", format(dateRange.from, "yyyy-MM-dd"));
      if (dateRange?.to) p.set("checkOut", format(dateRange.to, "yyyy-MM-dd"));
      if (guests) p.set("guests", String(guests));
    } else {
      if (singleDate) p.set("date", format(singleDate, "yyyy-MM-dd"));
      // El módulo de reserva de tours lee "adults"; yates/transporte, "guests".
      if (guests) p.set(target === "tours" ? "adults" : "guests", String(guests));
      if (target === "yachts") p.set("hours", hours);
    }
    return p;
  };

  const goWithParams = (path: string, target: Tab | "destination") => {
    const p = dateParams(target);
    const sep = path.includes("?") ? "&" : "?";
    navigate(p.toString() ? `${path}${sep}${p.toString()}` : path);
  };

  const suggestions = useMemo<Suggestion[]>(() => {
    const q = normalize(query.trim());
    if (q.length < 2) return [];
    const out: Suggestion[] = [];
    const match = (s: string) => normalize(s).includes(q);

    for (const d of DESTINATIONS) {
      if (match(d.label)) out.push({ type: "destination", label: d.label, path: `/stays?destination=${d.value}` });
    }
    for (const p of properties) {
      if (match(p.title) || match(p.location))
        out.push({ type: "stays", label: p.title, sub: p.location, path: `/stays/${p.id}` });
    }
    for (const tour of allTourCards as any[]) {
      if (match(tour.title) || match(tour.subtitle || ""))
        out.push({ type: "tours", label: tour.title, sub: tour.subtitle, path: `/tours/${tour.id}` });
    }
    for (const y of yachts) {
      if (match(y.name) || match(y.model) || match("yate yacht"))
        out.push({ type: "yachts", label: y.name, sub: y.model, path: `/yachts/${y.id}` });
    }
    if (match(t.airport) || match("aeropuerto airport transporte transport traslado")) {
      out.push({ type: "transport", label: t.airportTransport, path: "/activities/transportation" });
    }
    // Primero lo de la pestaña activa, luego el resto del sitio.
    const rank = (s: Suggestion) => (s.type === tab || (tab === "stays" && s.type === "destination") ? 0 : 1);
    return out.sort((a, b) => rank(a) - rank(b)).slice(0, 8);
  }, [query, properties, tab, t]);

  const goSuggestion = (s: Suggestion) => {
    setOpenSuggestions(false);
    goWithParams(s.path, s.type);
  };

  const handleSearch = () => {
    const q = query.trim();
    if (tab === "stays") {
      const dest = DESTINATIONS.find((d) => normalize(d.label) === normalize(q));
      if (!q || dest) {
        // Buscador de estancias de siempre.
        onSearch?.({
          destination: dest?.value || "",
          checkIn: dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : "",
          checkOut: dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : "",
          guests,
        });
        return;
      }
      const p = dateParams();
      p.set("q", q);
      navigate(`/stays?${p.toString()}`);
      return;
    }
    if (tab === "tours") {
      const p = dateParams();
      if (q) p.set("q", q);
      navigate(`/tours?${p.toString()}`);
      return;
    }
    if (tab === "yachts") {
      const p = dateParams();
      if (q) p.set("q", q);
      navigate(`/yachts?${p.toString()}`);
      return;
    }
    // Lugares elegidos de la lista: llegan al formulario de reserva con el precio ya calculado.
    // Van en el state (no en la URL: son direcciones de clientes). Texto sin elegir: va en la URL
    // y allá se abre la lista para que escojan.
    const p = new URLSearchParams();
    if (!fromPlace && from.trim()) p.set("from", from.trim());
    if (!toPlace && to.trim()) p.set("to", to.trim());
    if (singleDate) p.set("date", format(singleDate, "yyyy-MM-dd"));
    if (time) p.set("time", time);
    if (guests) p.set("guests", String(guests));
    const state: TransportNavState = { transport: { pickupPlace: fromPlace, dropoffPlace: toPlace } };
    navigate(`/activities/transportation${p.toString() ? `?${p.toString()}` : ""}`, {
      state: fromPlace || toPlace ? state : undefined,
    });
  };

  const tabs: { key: Tab; icon: React.ReactNode }[] = [
    { key: "stays", icon: <Home className="h-4 w-4" /> },
    { key: "tours", icon: <Compass className="h-4 w-4" /> },
    { key: "yachts", icon: <Ship className="h-4 w-4" /> },
    { key: "transport", icon: <Car className="h-4 w-4" /> },
  ];

  const dateButton = (label: string, value?: string) => (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            "h-10 w-full justify-start text-left font-normal pl-8 text-sm rounded-[4px] font-inter bg-transparent border-0 text-white hover:bg-white/[0.22] hover:text-white focus:bg-white/[0.25] transition-all duration-200 ease-out",
            !value && "text-white/55"
          )}
        >
          {value || label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 rounded-[8px]" align="start">
        {tab === "stays" ? (
          <Calendar
            mode="range"
            selected={dateRange}
            onSelect={setDateRange}
            numberOfMonths={2}
            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
            initialFocus
            className="pointer-events-auto"
          />
        ) : (
          <Calendar
            mode="single"
            selected={singleDate}
            onSelect={setSingleDate}
            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
            initialFocus
            className="pointer-events-auto"
          />
        )}
      </PopoverContent>
    </Popover>
  );

  const separator = <div className="hidden lg:block w-px h-8 bg-white/[0.18]" />;

  const qNorm = normalize(query.trim());
  const pickerYachts = yachts.filter(
    (y) => !qNorm || normalize(y.name).includes(qNorm) || normalize(y.model).includes(qNorm)
  );
  const pickerTours = (allTourCards as any[]).filter(
    (tour) => !qNorm || normalize(tour.title).includes(qNorm) || normalize(tour.subtitle || "").includes(qNorm)
  );
  const tourFromPrice = (tour: any) =>
    tour.pricing?.shared?.currentPrice || tour.pricing?.currentPrice || 0;

  const pickerCardClass =
    "shrink-0 w-44 text-left rounded-[12px] overflow-hidden bg-white shadow-lg hover:-translate-y-0.5 transition-transform duration-200";
  const pickerLabel = (text: string) => (
    <div className="text-left text-white text-sm font-inter mb-2 drop-shadow">{text}</div>
  );

  return (
    <div ref={boxRef} className="relative">
      {/* Pestañas */}
      <div className="flex flex-wrap justify-center gap-2 mb-3">
        {tabs.map(({ key, icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => { setTab(key); setOpenSuggestions(false); }}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-inter transition-all duration-200 border",
              tab === key
                ? "bg-white text-black border-white"
                : "bg-white/[0.18] text-white border-white/[0.35] hover:bg-white/[0.3]"
            )}
            style={{ backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
          >
            {icon}
            {t.tabs[key]}
          </button>
        ))}
      </div>

      <div
        className="rounded-[16px] p-[10px]"
        style={{
          background: "rgba(255,255,255,0.18)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.35)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.25)",
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1px_1fr_1px_1fr_1px_auto] gap-0 items-center">
          {/* Texto / origen */}
          <div className="relative px-3 py-2">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-white/70 z-10 pointer-events-none" />
            {tab === "transport" ? (
              <AddressAutocomplete
                variant="hero"
                label={t.from}
                placeholder={t.from}
                value={fromPlace}
                onChange={setFromPlace}
                onTextChange={setFrom}
              />
            ) : (
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setOpenSuggestions(true); loadProperties(); }}
                onFocus={() => { setOpenSuggestions(true); loadProperties(); }}
                onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
                placeholder={t.searchPlaceholder[tab]}
                className={fieldClass}
              />
            )}
            {tab !== "transport" && openSuggestions && suggestions.length > 0 && (
              <div className="absolute left-3 right-3 top-full mt-2 z-50 rounded-[8px] bg-white shadow-xl overflow-hidden text-left max-h-80 overflow-y-auto">
                {suggestions.map((s, i) => (
                  <button
                    key={`${s.path}-${i}`}
                    type="button"
                    onClick={() => goSuggestion(s)}
                    className="w-full px-4 py-2.5 hover:bg-black/[0.04] flex items-baseline gap-2"
                  >
                    <span className="text-[11px] uppercase tracking-wide text-black/45 shrink-0 w-16">
                      {t.typeLabel[s.type]}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm text-black truncate">{s.label}</span>
                      {s.sub && <span className="block text-xs text-black/50 truncate">{s.sub}</span>}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {separator}

          {/* Fechas / destino transporte */}
          <div className="relative px-3 py-2">
            {tab === "transport" ? (
              <>
                <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-white/70 z-10 pointer-events-none" />
                <AddressAutocomplete
                  variant="hero"
                  label={t.to}
                  placeholder={t.to}
                  value={toPlace}
                  onChange={setToPlace}
                  onTextChange={setTo}
                />
              </>
            ) : (
              <>
                <CalendarIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-white/70 z-10 pointer-events-none" />
                {tab === "stays"
                  ? dateButton(
                      `${t.checkIn} - ${t.checkOut}`,
                      dateRange?.from
                        ? dateRange.to
                          ? `${format(dateRange.from, "MMM dd")} - ${format(dateRange.to, "MMM dd")}`
                          : format(dateRange.from, "MMM dd, yyyy")
                        : undefined
                    )
                  : dateButton(t.date, singleDate ? format(singleDate, "MMM dd, yyyy") : undefined)}
              </>
            )}
          </div>

          {separator}

          {/* Huéspedes/personas, horas u hora */}
          <div className="relative px-3 py-2 flex items-center gap-2">
            {tab === "transport" ? (
              <>
                <div className="relative flex-1">
                  <CalendarIcon className="absolute left-2 top-1/2 -translate-y-1/2 h-5 w-5 text-white/70 z-10 pointer-events-none" />
                  {dateButton(t.date, singleDate ? format(singleDate, "MMM dd") : undefined)}
                </div>
                <div className="relative w-20">
                  <Users className="absolute left-2 top-1/2 -translate-y-1/2 h-5 w-5 text-white/70 z-10 pointer-events-none" />
                  <input
                    type="number"
                    min="1"
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value))}
                    aria-label={t.people}
                    className={cn(fieldClass, "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none")}
                  />
                </div>
                <div className="relative w-28">
                  <Clock className="absolute left-2 top-1/2 -translate-y-1/2 h-5 w-5 text-white/70 z-10 pointer-events-none" />
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    aria-label={t.time}
                    className={cn(fieldClass, "[color-scheme:dark]")}
                  />
                </div>
              </>
            ) : (
              <>
                {tab === "yachts" && (
                  <Select value={hours} onValueChange={setHours}>
                    <SelectTrigger
                      aria-label={t.hours}
                      className="h-10 w-24 text-sm rounded-[4px] font-inter bg-transparent border-0 text-white focus:ring-0 focus:ring-offset-0 [&>svg]:text-white/70 hover:bg-white/[0.22] transition-all duration-200"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-[8px]">
                      <SelectItem value="4">4 {t.hours.toLowerCase()}</SelectItem>
                      <SelectItem value="6">6 {t.hours.toLowerCase()}</SelectItem>
                      <SelectItem value="8">8 {t.hours.toLowerCase()}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                <div className="relative flex-1">
                  <Users className="absolute left-2 top-1/2 -translate-y-1/2 h-5 w-5 text-white/70" />
                  <input
                    type="number"
                    min="1"
                    placeholder={tab === "stays" ? t.guests : t.people}
                    aria-label={tab === "stays" ? t.guests : t.people}
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value))}
                    className={cn(fieldClass, "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none")}
                  />
                </div>
              </>
            )}
          </div>

          {separator}

          {/* Buscar */}
          <div className="px-2 py-2">
            <Button
              onClick={handleSearch}
              className="h-11 w-full lg:w-auto px-9 py-[13px] rounded-[50px] font-cormorant font-normal text-[16px] tracking-[0.08em] text-white hover:scale-100 hover:shadow-none transition-all duration-200 ease-out"
              style={{
                background: "rgba(255,255,255,0.25)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.45)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.38)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.25)"; }}
            >
              {tab === "transport" && fromPlace && toPlace ? t.book : t.search}
            </Button>
          </div>
        </div>

        {/* Transporte: precio al elegir origen y destino */}
        {tab === "transport" && (from.trim() || to.trim() || fromPlace || toPlace) && (
          <div className="mt-1 px-4 py-2.5 border-t border-white/[0.18] text-left text-white font-inter">
            {transportPrice !== null && fromPlace && toPlace ? (
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="text-sm text-white/85 min-w-0">
                  {placeLabel(fromPlace)} → {placeLabel(toPlace)} · {distanceKm} km
                </span>
                <span className="text-lg font-semibold whitespace-nowrap">
                  ${new Intl.NumberFormat("es-MX").format(transportPrice)} MXN
                  <span className="ml-1.5 text-xs font-normal text-white/75">{t.oneWay}</span>
                </span>
              </div>
            ) : calculating ? (
              <div className="flex items-center gap-2 text-sm text-white/85">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.calculatingPrice}
              </div>
            ) : (
              <div className="text-sm text-white/85">{priceError ? t.priceError : t.pickBoth}</div>
            )}
          </div>
        )}
      </div>

      {/* Selector directo por pestaña: yates/tours para escoger, ciudades en estancias */}
      {tab === "yachts" && pickerYachts.length > 0 && (
        <div className="mt-4">
          {pickerLabel(t.pickYacht)}
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {pickerYachts.map((y) => {
              const price = y.pricing.find((pr) => String(pr.hours) === hours) || y.pricing[0];
              return (
                <button key={y.id} type="button" className={pickerCardClass}
                  onClick={() => goWithParams(`/yachts/${y.id}`, "yachts")}>
                  <img src={y.image} alt={y.name} loading="lazy" className="h-24 w-full object-cover" />
                  <span className="block p-3">
                    <span className="block text-sm font-semibold text-black truncate">{y.name}</span>
                    <span className="block text-xs text-black/55 truncate">{y.model} · {y.size} · {y.capacity}–{y.maxCapacity} {t.peopleShort}</span>
                    <span className="block mt-1 text-sm font-bold text-black">${price.price} {y.currency} <span className="text-xs font-normal text-black/55">· {price.hours} {t.hours.toLowerCase()}</span></span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === "tours" && pickerTours.length > 0 && (
        <div className="mt-4">
          {pickerLabel(t.pickTour)}
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {pickerTours.map((tour) => (
              <button key={tour.id} type="button" className={pickerCardClass}
                onClick={() => goWithParams(`/tours/${tour.id}`, "tours")}>
                <img src={tour.image} alt={tour.title} loading="lazy" className="h-24 w-full object-cover" />
                <span className="block p-3">
                  <span className="block text-sm font-semibold text-black truncate">{tour.title}</span>
                  <span className="block text-xs text-black/55 truncate">{tour.duration}</span>
                  {tourFromPrice(tour) > 0 && (
                    <span className="block mt-1 text-sm font-bold text-black">{t.fromPrice} ${tourFromPrice(tour).toLocaleString()}</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === "stays" && (
        <div className="mt-4">
          {pickerLabel(t.pickCity)}
          <div className="flex flex-wrap gap-2">
            {DESTINATIONS.map((d) => (
              <button key={d.value} type="button"
                onClick={() => onSearch?.({
                  destination: d.value,
                  checkIn: dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : "",
                  checkOut: dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : "",
                  guests,
                })}
                className="px-4 py-2 rounded-full text-sm font-inter text-white border border-white/[0.35] bg-white/[0.18] hover:bg-white/[0.3] transition-all duration-200"
                style={{ backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

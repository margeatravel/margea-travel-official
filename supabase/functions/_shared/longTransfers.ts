// Long transfers: minimum price per leg in MXN = supplier's net + 18%, after the 5% card fee,
// rounded to 50: net * 1.18 / 0.95. Nets live in Operaciones; never write them here (public page).
// The per-km formula falls below what the supplier charges on these routes.
// Same file in the website and in the WhatsApp bot: change both.
// `km` = driving distance from Cancún airport, so street names don't match a far town.
const LONG_ROUTES: { price: number; km: [number, number]; match: RegExp }[] = [
  { price: 3600, km: [130, 185], match: /tulum.*(airport|aeropuerto)|(airport|aeropuerto).*tulum|\btqo\b/ },
  { price: 4100, km: [100, 180], match: /chiquila|holbox/ },
  { price: 5600, km: [160, 230], match: /chichen/ },
  { price: 4350, km: [135, 185], match: /valladolid/ },
  { price: 8700, km: [260, 360], match: /merida/ },
  { price: 8700, km: [280, 420], match: /mahahual|majahual/ },
  { price: 8700, km: [330, 440], match: /chetumal/ },
];
// Any other trip over 140 km (Cobá, Bacalar, hotel to hotel…): price of the table route of that length
const LONG_BANDS: [maxKm: number, price: number][] = [
  [160, 4100], [185, 4350], [240, 5600], [Infinity, 8700],
];

const plain = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Minimum price per leg of a long transfer; 0 when the normal formula applies. */
export function longTransferMinimum(pickup: string, dropoff: string, distanceKm: number): number {
  const from = plain(pickup);
  const to = plain(dropoff);
  const route = LONG_ROUTES.find((r) =>
    distanceKm >= r.km[0] && distanceKm <= r.km[1] && (r.match.test(from) || r.match.test(to)));
  if (route) return route.price;
  if (!(distanceKm > 140)) return 0;
  return LONG_BANDS.find(([maxKm]) => distanceKm <= maxKm)![1];
}

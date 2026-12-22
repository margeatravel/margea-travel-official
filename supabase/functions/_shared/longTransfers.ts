// Long transfers: never below the public price of the supplier's 2026 table, per leg in MXN.
// The per-km formula falls below what the supplier charges on these routes.
// Same file in the website and in the WhatsApp bot: change both.
// `km` = driving distance from Cancún airport, so street names don't match a far town.
const LONG_ROUTES: { price: number; km: [number, number]; match: RegExp }[] = [
  { price: 5000, km: [130, 185], match: /tulum.*(airport|aeropuerto)|(airport|aeropuerto).*tulum|\btqo\b/ },
  { price: 5000, km: [100, 180], match: /chiquila|holbox/ },
  { price: 6000, km: [160, 230], match: /chichen/ },
  { price: 5500, km: [135, 185], match: /valladolid/ },
  { price: 9500, km: [260, 360], match: /merida/ },
  { price: 9500, km: [280, 420], match: /mahahual|majahual/ },
  { price: 9800, km: [330, 440], match: /chetumal/ },
];
// Any other trip over 140 km (Cobá, Bacalar, hotel to hotel…): price of the table route of that length
const LONG_BANDS: [maxKm: number, price: number][] = [
  [160, 5000], [185, 5500], [240, 6000], [345, 9500], [Infinity, 9800],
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

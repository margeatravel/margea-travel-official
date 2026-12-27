// Tour ID → thumbnail image map (single source of truth for cart/upsell thumbnails)
import { whaleSharkCover } from "./whaleSharkImages";
import { media, mediaImg } from "@/lib/media";

export const tourImageMap: Record<string, string> = {
  "extreme-adventuring": mediaImg("/tour-images/extreme-adventuring-2.png", 800),
  "extreme-horseback-riding": mediaImg("/tour-images/horseback-1.png", 800),
  "private-snorkeling": mediaImg("/tour-images/snorkeling-1.png", 800),
  "snorkeling-adventure": media("/tour-images/snorkeling-adventure-cover.jpg"),
  "cenote-adventuring": media("/tour-images/cenote-1.png"),
  "city-taco-tour": mediaImg("/tour-images/taco-1.png", 800),
  "chichen-itza": media("/tour-images/chichen-itza-pyramid.jpg"),
  "akumal-sea-turtle": media("/tour-images/akumal-turtle-2.jpg"),
  "dolphin-swim-experience": media("/tour-images/dolphin-tulum-5.jpg"),
  "isla-mujeres": media("/property-images/isla-mujeres-hero.webp"),
  "wave-runner": media("/tour-images/wave-runner-1.jpeg"),
  "sea-doo-jet-ski": "/tour-images/jet-ski/sea-doo-card.webp",
  "mayan-jungle-tour": media("/tour-images/mayan-jungle-tour-1.jpeg"),
  "extreme-snorkeling-package": media("/tour-images/extreme-combo-1.png"),
  "full-experience-two-days": media("/tour-images/extreme-adventuring-1.png"),
  "snorkeling-cenote-package": mediaImg("/tour-images/cenote-2.png", 800),
  "whale-shark-snorkeling": whaleSharkCover,
};

export function getTourImage(tourId: string): string | null {
  return tourImageMap[tourId] ?? null;
}

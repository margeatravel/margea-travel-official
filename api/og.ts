// api/og.ts — Vercel Edge Function: per-item Open Graph tags for crawlers.
//
// WhatsApp / Facebook / Telegram crawlers do NOT run JavaScript, so they only
// ever see the static tags in index.html (generic homepage image). This
// function serves that same index.html but with og:title / og:description /
// og:image replaced by the shared item's own data (stay photo, yacht photo,
// tour photo, car photo).
//
// It only runs for crawler User-Agents: vercel.json rewrites detail-page URLs
// to /api/og when the UA matches a known crawler. Real visitors never hit
// this function — they get the static index.html and the SPA renders
// client-side as before. If the item can't be resolved, the function still
// returns index.html with the correct canonical og:url and the generic image
// (same as today), so nothing can break.
//
// Data sources (same as the app itself):
// - stays / developments / hotels: Supabase `properties` table (REST, anon key)
// - yachts: src/data/yachts-data.ts (static, same file the YachtDetail page uses)
// - tours: src/data/tourImages.ts (image) + titles/descriptions from TourDetail
// - cars: Supabase `rental_cars` table, falling back to the YAAB seed data

import { yachts, getYachtContent } from "../src/data/yachts-data";
import { tourImageMap } from "../src/data/tourImages";
import { getYaabCarBySlug } from "../src/data/yaab-cars-data";

export const config = { runtime: "edge" };

const SITE = "https://margeatravel.com";
const GENERIC_IMAGE = `${SITE}/og-image.jpg`;
const GENERIC_TITLE = "Margea | Riviera Maya Stays, Tours & Concierge";
const GENERIC_DESC =
  "Book luxury vacation rentals and tours in Cancun, Playa del Carmen & Tulum. Save on platform fees. 24/7 concierge. Instant confirmation.";

// Public Supabase URL + publishable (anon) key — the same values shipped in
// the client bundle (import.meta.env.VITE_SUPABASE_*). Env vars win when set.
const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ||
  "https://qikiiopqmiwsedpvxjqx.supabase.co";
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_yfHU5JsvZTN774mGPq06Og_C3--MtBq";

interface OgMeta {
  title: string;
  description: string;
  image: string;
}

// Tour titles/descriptions, copied from the English content in
// src/pages/TourDetail.tsx (tourContent.en). The tour image comes from
// src/data/tourImages.ts (tourImageMap), the single source of truth.
const TOUR_META: Record<string, { title: string; description: string }> = {
  "extreme-adventuring": {
    title: "Extreme Adventuring",
    description: "The Best ATV Excursion in Cancun.",
  },
  "extreme-horseback-riding": {
    title: "Extreme Horseback Riding",
    description: "Horseback and ATV Circuit, Zipline, Cenote and Mayan Show",
  },
  "cenote-adventuring": {
    title: "Cenote Adventuring",
    description: "Boutique Experience in 3 Private Cenotes with Mayan Show and Snack",
  },
  "snorkeling-adventure": {
    title: "Snorkeling Adventure",
    description: "Snorkel the biggest reef in 'The Americas'",
  },
  "private-snorkeling": {
    title: "Private Snorkeling",
    description: "Exclusive private boat experience with snorkeling in Puerto Morelos",
  },
  "city-taco-tour": {
    title: "Beach Taco Tour",
    description: "Beachside Gastronomic Experience in Puerto Morelos (From Cancun)",
  },
  "wave-runner": {
    title: "Puerto Maya Wave Runner",
    description: "Adrenaline ride across the Nichupté Lagoon on wave runners.",
  },
  "mayan-jungle-tour": {
    title: "Mayan Jungle Tour",
    description: "Speed boat, snorkeling & sacred Mayan ceremony in the jungle.",
  },
  "whale-shark-snorkeling": {
    title: "Whale Shark Snorkeling Adventure",
    description:
      "Swim alongside the gentle giants of the Caribbean. Seasonal, May–September.",
  },
  "extreme-snorkeling-package": {
    title: "Extreme Adventuring + Snorkeling Adventure Package",
    description: "The ultimate combo: ATV jungle adventure meets Caribbean snorkeling",
  },
  "full-experience-two-days": {
    title: "Full Experience Adventure Two Days ATV Package",
    description:
      "Two days of pure adventure: explore cenotes, jungle trails, and ancient Maya sites",
  },
  "snorkeling-cenote-package": {
    title: "Snorkeling Adventure with Cenote Adventure Package",
    description:
      "Discover the best of both worlds: snorkel in the Caribbean and swim in magical cenotes",
  },
  "chichen-itza": {
    title: "Chichen Itza Tour",
    description: "Visit the iconic Mayan pyramid of Chichen Itza with Margea Travel.",
  },
  "akumal-sea-turtle": {
    title: "Akumal Reef, Sea Turtle Sanctuary Swim",
    description: "Swim with sea turtles at the Akumal reef sanctuary.",
  },
  "dolphin-swim-experience": {
    title: "Dolphin Swim Experience",
    description: "Swim with dolphins in Tulum–Akumal or Playa del Carmen – Maroma.",
  },
  "isla-mujeres": {
    title: "Isla Mujeres Tour",
    description: "Day trip to Isla Mujeres with Margea Travel.",
  },
};

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function absImage(u: string | null | undefined): string {
  if (!u) return GENERIC_IMAGE;
  if (u.startsWith("http://") || u.startsWith("https://")) return u;
  if (u.startsWith("/")) return `${SITE}${u}`;
  return GENERIC_IMAGE;
}

async function supabaseRow(
  table: string,
  filter: string,
  select: string,
): Promise<Record<string, unknown> | null> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?select=${select}&${filter}`,
    {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
    },
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as unknown;
  return Array.isArray(rows) && rows.length > 0
    ? (rows[0] as Record<string, unknown>)
    : null;
}

async function resolveMeta(
  type: string,
  id: string,
): Promise<OgMeta | null> {
  if (type === "stay") {
    const row = await supabaseRow(
      "properties",
      `id=eq.${encodeURIComponent(id)}`,
      "title,description,location,bedrooms,max_guests,image_urls",
    );
    if (!row || typeof row.title !== "string") return null;
    const title = row.title as string;
    const desc =
      (typeof row.description === "string" && row.description) ||
      `${title} in ${row.location || "Cancun"} — ${row.bedrooms || ""} bedrooms, sleeps ${row.max_guests || ""}. Book direct with Margea.`;
    const imgs = row.image_urls as string[] | undefined;
    return {
      title: `${title} | Margea Stays`,
      description: desc.slice(0, 160),
      image: absImage(imgs?.[0]),
    };
  }

  if (type === "yacht") {
    const yacht = yachts.find((y) => y.id === id);
    if (!yacht) return null;
    const content = getYachtContent(id, "en");
    const desc = content?.description || yacht.description || "";
    return {
      title: `${yacht.name} — ${yacht.model} ${yacht.size} | Margea Yachts`,
      description: desc.slice(0, 160),
      image: absImage(yacht.image),
    };
  }

  if (type === "tour") {
    const meta = TOUR_META[id];
    if (!meta) return null;
    return {
      title: `${meta.title} | Margea Tours`,
      description: meta.description.slice(0, 160),
      image: absImage(tourImageMap[id]),
    };
  }

  if (type === "car") {
    const row = await supabaseRow(
      "rental_cars",
      `slug=eq.${encodeURIComponent(id)}&active=eq.true`,
      "slug,name,trim,year,image_url,description_en",
    );
    if (row && typeof row.name === "string") {
      return {
        title: `${row.name} ${row.trim || ""} ${row.year || ""} — Car Rental Cancún | Margea`.replace(
          /\s+/g,
          " ",
        ),
        description: String(
          row.description_en || "Car rental in Cancun with Margea Travel.",
        ).slice(0, 160),
        image: absImage(typeof row.image_url === "string" ? row.image_url : null),
      };
    }
    const seed = getYaabCarBySlug(id);
    if (!seed) return null;
    return {
      title: `${seed.name} ${seed.trim} ${seed.year} — Car Rental Cancún | Margea`,
      description: seed.description.slice(0, 160),
      image: absImage(seed.imageUrl),
    };
  }

  return null;
}

function injectOg(html: string, meta: OgMeta, canonicalPath: string): string {
  const title = esc(meta.title);
  const desc = esc(meta.description);
  const image = esc(meta.image);
  const url = `${SITE}${canonicalPath}`;
  let out = html;

  // Note: index.html writes some tags across multiple lines, so the patterns
  // below tolerate whitespace/newlines between attributes.
  out = out.replace(
    /<title>.*?<\/title>/,
    `<title>${title}</title>`,
  );
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${desc}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${url}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${title}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${desc}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${image}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image:secure_url" content="${image}" />`,
  );
  // Item photos are not 1200x630: drop the homepage dimensions so crawlers
  // measure the real image instead of trusting a wrong size.
  out = out.replace(/<meta\s+property="og:image:width"[^>]*\/>\n?/g, "");
  out = out.replace(/<meta\s+property="og:image:height"[^>]*\/>\n?/g, "");
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${title}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${desc}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:image" content="${image}" />`,
  );
  return out;
}

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const type = url.searchParams.get("type") || "";
  const id = url.searchParams.get("id") || "";
  const host = req.headers.get("host") || "www.margeatravel.com";
  const origin = `https://${host}`;

  const canonicalPath =
    type === "stay"
      ? `/stays/${id}`
      : type === "yacht"
        ? `/yachts/${id}`
        : type === "tour"
          ? `/tours/${id}`
          : type === "car"
            ? `/activities/car-rentals/${id}`
            : "/";

  let meta: OgMeta | null = null;
  try {
    meta = await resolveMeta(type, id);
  } catch {
    meta = null;
  }

  // Same index.html the SPA serves; only the OG tags differ.
  const res = await fetch(`${origin}/index.html`, {
    headers: { "user-agent": "margea-og/1.0" },
  });
  const html = await res.text();

  const finalHtml = meta
    ? injectOg(html, meta, canonicalPath)
    : // Item not found: keep the generic tags, but fix og:url so the preview
      // doesn't claim to be the homepage.
      html.replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
        `<meta property="og:url" content="${SITE}${canonicalPath}" />`,
      );

  return new Response(finalHtml, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      // Short cache: item data changes, and WhatsApp/Facebook cache the
      // preview on their side anyway.
      "cache-control": "public, max-age=600",
    },
  });
}

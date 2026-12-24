// scripts/generate-og-data.mjs — regenerates public/og-data.json.
//
// The Edge Function api/og.ts CANNOT import the app's TS data files
// (src/data/yachts-data.ts, tourImages.ts, yaab-cars-data.ts): they pull in
// the "@/lib/media" alias and Vite-only ".asset.json" imports, which the Edge
// runtime cannot bundle (Vercel build failed on exactly that). So the small
// data the function needs (slug -> title + description + cover image URL)
// lives in public/og-data.json as plain JSON, and api/og.ts fetches it from
// the site's own origin at runtime.
//
// After changing yachts / tour images / YAAB seed cars in src/data, re-run:
//   node scripts/generate-og-data.mjs
// ...and push the regenerated public/og-data.json together with any code change.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORAGE_URL =
  "https://qikiiopqmiwsedpvxjqx.supabase.co/storage/v1/object/public/site-images";
const SITE = "https://margeatravel.com";
const GENERIC_IMAGE = `${SITE}/og-image-v2.jpg`;

function absImage(u) {
  if (!u) return GENERIC_IMAGE;
  if (u.startsWith("http://") || u.startsWith("https://")) return u;
  if (u.startsWith("/")) return `${SITE}${u}`;
  return GENERIC_IMAGE;
}

function mediaToUrl(p) {
  if (!p) return "";
  if (p.startsWith("http://") || p.startsWith("https://")) return p;
  return `${STORAGE_URL}${p.startsWith("/") ? p : `/${p}`}`;
}

// Decode a double-quoted TS string literal captured by regex.
function unq(raw) {
  try {
    return JSON.parse(`"${raw}"`);
  } catch {
    return raw.replace(/\\"/g, '"').replace(/\\n/g, "\n").replace(/\\\\/g, "\\");
  }
}

// Extract a bracketed block starting at `openIdx` ("[" or "{") with depth counting.
function extractBracketed(text, openIdx) {
  const open = text[openIdx];
  const close = open === "[" ? "]" : "}";
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    const ch = text[i];
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return text.slice(openIdx, i + 1);
    }
  }
  throw new Error(`Unbalanced brackets starting at ${openIdx}`);
}

// Split a "[ {...}, {...} ]" literal into its top-level object literals.
function splitObjects(arrayLiteral) {
  const out = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i < arrayLiteral.length; i++) {
    const ch = arrayLiteral[i];
    if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && start >= 0) {
        out.push(arrayLiteral.slice(start, i + 1));
        start = -1;
      }
    }
  }
  return out;
}

function field(obj, name) {
  const m = obj.match(new RegExp(`${name}:\\s*"((?:[^"\\\\]|\\\\.)*)"`));
  return m ? unq(m[1]) : null;
}

function mediaField(obj, name) {
  const m = obj.match(new RegExp(`${name}:\\s*media\\("([^"]+)"\\)`));
  return m ? m[1] : null;
}

// ---- Yachts: src/data/yachts-data.ts -------------------------------------
const yachtsSrc = readFileSync(path.join(root, "src/data/yachts-data.ts"), "utf8");

// English descriptions from yachtContent (<id>: { en: { ..., description: "..." } })
const enDesc = {};
const ycStart = yachtsSrc.indexOf("export const yachtContent");
const ycEq = yachtsSrc.indexOf("=", ycStart);
const ycBlock = extractBracketed(yachtsSrc, yachtsSrc.indexOf("{", ycEq));
for (const m of ycBlock.matchAll(
  /["']?([A-Za-z0-9-]+)["']?:\s*\{\s*en:\s*\{[^}]*?description:\s*"((?:[^"\\]|\\.)*)"/gs,
)) {
  enDesc[m[1]] = unq(m[2]);
}

const yachtsArrStart = yachtsSrc.indexOf("export const yachts");
const yachtsEq = yachtsSrc.indexOf("=", yachtsArrStart);
const yachtsArr = extractBracketed(
  yachtsSrc,
  yachtsSrc.indexOf("[", yachtsEq),
);
const yachts = {};
for (const obj of splitObjects(yachtsArr)) {
  const id = field(obj, "id");
  const name = field(obj, "name");
  const model = field(obj, "model");
  const size = field(obj, "size");
  const image = mediaField(obj, "image");
  const desc = field(obj, "description");
  if (!id || !name) continue;
  yachts[id] = {
    title: `${name} — ${model} ${size} | Margea Yachts`,
    description: enDesc[id] || desc || "",
    image: mediaToUrl(image),
  };
}

// ---- Tours: images from src/data/tourImages.ts ----------------------------
const tourSrc = readFileSync(path.join(root, "src/data/tourImages.ts"), "utf8");
const tourImages = {};
for (const m of tourSrc.matchAll(/"([^"]+)":\s*media\("([^"]+)"\)/g)) {
  tourImages[m[1]] = mediaToUrl(m[2]);
}
if (/whale-shark-snorkeling/.test(tourSrc)) {
  const cover = JSON.parse(
    readFileSync(
      path.join(
        root,
        "src/assets/whale-shark/whale-shark-cover.webp.asset.json",
      ),
      "utf8",
    ),
  );
  tourImages["whale-shark-snorkeling"] = absImage(cover.url);
}

// ---- Cars: YAAB seed fallback from src/data/yaab-cars-data.ts -------------
const carsSrc = readFileSync(
  path.join(root, "src/data/yaab-cars-data.ts"),
  "utf8",
);
const seedStart = carsSrc.indexOf("export const yaabCarsSeed");
const seedEq = carsSrc.indexOf("=", seedStart);
const seedArr = extractBracketed(carsSrc, carsSrc.indexOf("[", seedEq));
const cars = {};
for (const obj of splitObjects(seedArr)) {
  const slug = field(obj, "slug");
  const name = field(obj, "name");
  const trim = field(obj, "trim") || "";
  const yearM = obj.match(/year:\s*(\d+)/);
  const image = mediaField(obj, "imageUrl");
  const desc = field(obj, "description");
  if (!slug || !name) continue;
  cars[slug] = {
    title: `${name} ${trim} ${yearM ? yearM[1] : ""} — Car Rental Cancún | Margea`.replace(
      /\s+/g,
      " ",
    ),
    description: desc || "",
    image: mediaToUrl(image),
  };
}

const out = { yachts, tourImages, cars };
writeFileSync(
  path.join(root, "public/og-data.json"),
  JSON.stringify(out, null, 2) + "\n",
);
console.log(
  `og-data.json: ${Object.keys(yachts).length} yachts, ${Object.keys(tourImages).length} tour images, ${Object.keys(cars).length} cars`,
);

// Build step: turns every blog page into real HTML so Google and AI crawlers
// (GPTBot, ClaudeBot, PerplexityBot… which don't run JavaScript) can read it.
// Runs after `vite build`. React then takes over the page in the browser.
//
//   dist/{es,en}/blog/index.html
//   dist/es/blog/categoria/<cat>/index.html · dist/en/blog/category/<cat>/index.html
//   dist/{es,en}/blog/<slug>/index.html
// …and adds the blog to dist/sitemap.xml and dist/llms.txt.

import fs from "node:fs";
import path from "node:path";
import {
  parsePost, sortPosts, findTranslation, relatedPosts, postJsonLd, postUrl, categoryUrl,
  formatDate, absoluteImage, SITE_URL, UI, WHATSAPP_DISPLAY,
} from "../src/lib/blog-core.js";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dist = path.join(root, "dist");
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ── load posts ──
const posts = [];
for (const lang of ["es", "en"]) {
  const dir = path.join(root, "content", "blog", lang);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".md") || f.startsWith("_")) continue;
    posts.push(parsePost(fs.readFileSync(path.join(dir, f), "utf8"), f));
  }
}
const all = sortPosts(posts);

// ── HTML helpers ──
function page({ lang, title, description, urlPath, image, type = "website", alternates = [], jsonLd = [], body }) {
  const url = `${SITE_URL}${urlPath}`;
  const head = [
    `<title data-rh="true">${esc(title)}</title>`,
    `<meta data-rh="true" name="description" content="${esc(description)}" />`,
    `<link data-rh="true" rel="canonical" href="${url}" />`,
    `<meta data-rh="true" property="og:type" content="${type}" />`,
    `<meta data-rh="true" property="og:url" content="${url}" />`,
    `<meta data-rh="true" property="og:title" content="${esc(title)}" />`,
    `<meta data-rh="true" property="og:description" content="${esc(description)}" />`,
    `<meta data-rh="true" property="og:image" content="${esc(absoluteImage(image))}" />`,
    `<meta data-rh="true" property="og:locale" content="${lang === "es" ? "es_MX" : "en_US"}" />`,
    `<meta data-rh="true" name="twitter:title" content="${esc(title)}" />`,
    `<meta data-rh="true" name="twitter:description" content="${esc(description)}" />`,
    `<meta data-rh="true" name="twitter:image" content="${esc(absoluteImage(image))}" />`,
    ...alternates.map((a) => `<link data-rh="true" rel="alternate" hreflang="${a.hreflang}" href="${SITE_URL}${a.path}" />`),
    ...jsonLd.map((ld) => `<script data-rh="true" type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`),
  ].join("\n    ");

  let html = template
    .replace(/<html lang="[^"]*">/, `<html lang="${lang === "es" ? "es-MX" : "en"}">`)
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, "")
    .replace(/<meta\s+property="og:(type|url|title|description|image)"[\s\S]*?\/>/g, "")
    .replace(/<meta\s+name="twitter:(title|description|image)"[\s\S]*?\/>/g, "")
    .replace("</head>", `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return html;
}

function write(urlPath, html) {
  const file = path.join(dist, urlPath, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const nav = (lang) => {
  const t = UI[lang];
  return `<header style="padding:16px 20px;background:#1d2839"><a href="/" style="color:#fff;font-family:Inter,sans-serif;font-weight:600;text-decoration:none">Margea Travel</a> · <a href="/${lang}/blog" style="color:#fff;font-family:Inter,sans-serif">${t.blog}</a></header>`;
};

const card = (p) =>
  `<li style="margin:0 0 18px"><a href="${postUrl(p)}"><strong>${esc(p.title)}</strong></a><br/><span>${esc(p.excerpt)}</span></li>`;

// ── listing + category pages ──
for (const lang of ["es", "en"]) {
  const t = UI[lang];
  const list = all.filter((p) => p.lang === lang);
  if (!list.length) continue;
  const cats = new Map(list.map((p) => [p.categorySlug, p.category]));
  const catLinks = [...cats.values()].map((c) => `<a href="${categoryUrl(lang, c)}">${esc(c)}</a>`).join(" · ");

  write(`/${lang}/blog`, page({
    lang, title: t.blogMetaTitle, description: t.blogMetaDescription, urlPath: `/${lang}/blog`, image: list[0].coverImage.src,
    alternates: [
      { hreflang: "es-MX", path: "/es/blog" }, { hreflang: "en", path: "/en/blog" }, { hreflang: "x-default", path: "/en/blog" },
    ],
    body: `${nav(lang)}<main class="blog-prose" style="max-width:900px;margin:0 auto;padding:40px 20px"><h1>${esc(t.blogTitle)}</h1><p>${esc(t.blogSubtitle)}</p><p>${catLinks}</p><ul style="list-style:none;padding:0">${list.map(card).join("")}</ul></main>`,
  }));

  for (const [slug, name] of cats) {
    const inCat = list.filter((p) => p.categorySlug === slug);
    const urlPath = categoryUrl(lang, name);
    write(urlPath, page({
      lang, title: `${name} | ${t.blogMetaTitle}`, description: t.blogMetaDescription, urlPath, image: inCat[0].coverImage.src,
      body: `${nav(lang)}<main class="blog-prose" style="max-width:900px;margin:0 auto;padding:40px 20px"><h1>${esc(name)}</h1><ul style="list-style:none;padding:0">${inCat.map(card).join("")}</ul></main>`,
    }));
  }
}

// ── posts ──
for (const p of all) {
  const t = UI[p.lang];
  const tr = findTranslation(all, p);
  const es = p.lang === "es" ? p : tr;
  const en = p.lang === "en" ? p : tr;
  const alternates = [
    es && { hreflang: "es-MX", path: postUrl(es) },
    en && { hreflang: "en", path: postUrl(en) },
    (en || es) && { hreflang: "x-default", path: postUrl(en || es) },
  ].filter(Boolean);
  const related = relatedPosts(all, p, 3);

  const body = `${nav(p.lang)}
<article style="max-width:760px;margin:0 auto;padding:40px 20px">
  <nav aria-label="Breadcrumb" style="font-family:Inter,sans-serif;font-size:12px"><a href="/">${t.home}</a> › <a href="/${p.lang}/blog">${t.blog}</a> › <a href="${categoryUrl(p.lang, p.category)}">${esc(p.category)}</a></nav>
  <h1 style="font-family:'Cormorant Garamond',serif;font-weight:300;font-size:44px;line-height:1.1;color:#1d2839">${esc(p.title)}</h1>
  <p style="font-family:Inter,sans-serif;font-size:13px;color:#6b7280">${t.by} ${esc(p.author)} · ${t.updated}: <time datetime="${p.dateModified}">${formatDate(p.dateModified, p.lang)}</time> · ${p.readingMinutes} ${t.minRead}${tr ? ` · <a href="${postUrl(tr)}">${t.otherLang}</a>` : ""}</p>
  <img src="${esc(p.coverImage.src)}" alt="${esc(p.coverImage.alt)}" width="1600" height="900" style="width:100%;height:auto;border-radius:12px" />
  ${p.tldr.length ? `<aside style="background:#f7f6f3;border-left:4px solid #b8975a;padding:20px;margin:28px 0;border-radius:10px"><p><strong>${t.tldr}</strong></p><ul>${p.tldr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></aside>` : ""}
  <div class="blog-prose">${p.bodyHtml}</div>
  <section style="background:#1d2839;color:#fff;padding:28px;border-radius:12px;margin-top:40px;text-align:center"><p>${esc(p.cta.text)}</p><p><a href="${p.cta.url}" style="color:#fff">${esc(p.cta.button)}</a> · <a href="${p.cta.whatsapp}" style="color:#fff">WhatsApp ${WHATSAPP_DISPLAY}</a></p></section>
  ${p.faq.length ? `<section class="blog-prose"><h2>${t.faq}</h2>${p.faq.map((f) => `<details open><summary><h3 style="display:inline">${esc(f.q)}</h3></summary><p>${esc(f.a)}</p></details>`).join("")}</section>` : ""}
  ${p.sources.length ? `<section class="blog-prose"><h2>${t.sources}</h2><ul>${p.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a></li>`).join("")}</ul></section>` : ""}
  ${related.length ? `<section class="blog-prose"><h2>${t.related}</h2><ul>${related.map((r) => `<li><a href="${postUrl(r)}">${esc(r.title)}</a></li>`).join("")}</ul></section>` : ""}
</article>`;

  write(postUrl(p), page({
    lang: p.lang, title: p.metaTitle, description: p.metaDescription, urlPath: postUrl(p),
    image: p.coverImage.src, type: "article", alternates, jsonLd: postJsonLd(p), body,
  }));
}

// ── sitemap.xml ──
const sitemapPath = path.join(dist, "sitemap.xml");
if (fs.existsSync(sitemapPath)) {
  let xml = fs.readFileSync(sitemapPath, "utf8");
  xml = xml.replace(/\s*<url><loc>[^<]*\/blog[^<]*<\/loc>[\s\S]*?<\/url>/g, "");
  if (!xml.includes("xmlns:xhtml")) xml = xml.replace("<urlset ", '<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml" ');
  const today = new Date().toISOString().slice(0, 10);
  const alt = (pairs) => pairs.map(([h, u]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${SITE_URL}${u}"/>`).join("");
  const entries = [];
  for (const lang of ["es", "en"]) {
    if (all.some((p) => p.lang === lang)) {
      entries.push(`  <url><loc>${SITE_URL}/${lang}/blog</loc><lastmod>${all.find((p) => p.lang === lang).dateModified || today}</lastmod><changefreq>daily</changefreq><priority>0.7</priority>${alt([["es-MX", "/es/blog"], ["en", "/en/blog"], ["x-default", "/en/blog"]])}</url>`);
    }
  }
  for (const p of all) {
    const tr = findTranslation(all, p);
    const pairs = [[p.lang === "es" ? "es-MX" : "en", postUrl(p)]];
    if (tr) pairs.push([tr.lang === "es" ? "es-MX" : "en", postUrl(tr)]);
    const en = p.lang === "en" ? p : tr;
    if (en) pairs.push(["x-default", postUrl(en)]);
    entries.push(`  <url><loc>${SITE_URL}${postUrl(p)}</loc><lastmod>${p.dateModified}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority>${alt(pairs)}</url>`);
  }
  xml = xml.replace("</urlset>", `${entries.join("\n")}\n</urlset>`);
  fs.writeFileSync(sitemapPath, xml);
}

// ── llms.txt ──
const llmsPath = path.join(dist, "llms.txt");
if (fs.existsSync(llmsPath)) {
  let txt = fs.readFileSync(llmsPath, "utf8").replace(/\n## Blog[\s\S]*$/, "");
  const line = (p) => `- [${p.title}](${SITE_URL}${postUrl(p)}): ${p.excerpt}`;
  txt += `\n\n## Blog\n\n- [Blog (English)](${SITE_URL}/en/blog)\n- [Blog (Español)](${SITE_URL}/es/blog)\n${all.filter((p) => p.lang === "en").map(line).join("\n")}\n${all.filter((p) => p.lang === "es").map(line).join("\n")}\n`;
  fs.writeFileSync(llmsPath, txt);
}

console.log(`prerender-blog: ${all.length} posts → static HTML`);

// Margea blog core — shared by the React app (src/lib/blog.ts) and the
// build-time prerender (scripts/prerender-blog.mjs). Plain JS on purpose so
// Node can import it without a TypeScript step.
//
// Posts live in content/blog/{es,en}/<slug>.md as Markdown with YAML
// frontmatter (see docs/blog-skill/assets/plantilla-post.md).

import { parse as parseYaml } from "yaml";
import { marked } from "marked";

export const SITE_URL = "https://www.margeatravel.com";
export const WHATSAPP_URL = "https://wa.me/529982334867";
export const WHATSAPP_DISPLAY = "+52 998 233 4867";
export const LOGO_URL =
  "https://storage.googleapis.com/gpt-engineer-file-uploads/IXsRV5ynbeabDVUFiYUGp0iCaFH2/uploads/1770306413597-logo_margea_fondo_transparente.png.png";

/** Internal link placeholders → real site routes */
export const URL_PLACEHOLDERS = {
  "{{URL_ESTANCIAS}}": "/stays",
  "{{URL_STAYS}}": "/stays",
  "{{URL_TOURS}}": "/tours",
  "{{URL_CONCIERGE}}": "/concierge",
  "{{URL_PROPIETARIOS}}": "/property-management",
  "{{URL_OWNERS}}": "/property-management",
  "{{URL_YATES}}": "/yachts",
  "{{URL_YACHTS}}": "/yachts",
  "{{URL_TRANSPORTE}}": "/activities/transportation",
  "{{URL_TRANSPORTATION}}": "/activities/transportation",
};

export const UI = {
  es: {
    blog: "Blog",
    home: "Inicio",
    blogTitle: "Blog de viajes de Margea Travel",
    blogSubtitle: "Guías honestas y prácticas para viajar a Cancún, Tulum, Playa del Carmen y la Riviera Maya.",
    blogMetaTitle: "Blog de viajes Riviera Maya | Margea Travel",
    blogMetaDescription:
      "Guías prácticas para viajar a Cancún, Tulum, Playa del Carmen, Puerto Morelos y Akumal: cenotes, tours, dónde hospedarte y tips de expertos locales.",
    categoryPath: "categoria",
    all: "Todos",
    updated: "Actualizado",
    minRead: "min de lectura",
    tldr: "En resumen",
    faq: "Preguntas frecuentes",
    sources: "Fuentes",
    related: "Más artículos",
    readMore: "Leer artículo",
    by: "Por",
    whatsapp: "Escríbenos por WhatsApp",
    backToBlog: "Volver al blog",
    otherLang: "Read in English",
  },
  en: {
    blog: "Blog",
    home: "Home",
    blogTitle: "Margea Travel Journal",
    blogSubtitle: "Honest, practical guides for traveling to Cancun, Tulum, Playa del Carmen and the Riviera Maya.",
    blogMetaTitle: "Riviera Maya Travel Blog | Margea Travel",
    blogMetaDescription:
      "Practical guides for Cancun, Tulum, Playa del Carmen, Puerto Morelos and Akumal: cenotes, tours, where to stay and tips from local experts.",
    categoryPath: "category",
    all: "All",
    updated: "Updated",
    minRead: "min read",
    tldr: "Key takeaways",
    faq: "Frequently asked questions",
    sources: "Sources",
    related: "More articles",
    readMore: "Read article",
    by: "By",
    whatsapp: "Message us on WhatsApp",
    backToBlog: "Back to blog",
    otherLang: "Leer en español",
  },
};

export function slugify(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolvePlaceholders(text) {
  let out = String(text ?? "");
  for (const [k, v] of Object.entries(URL_PLACEHOLDERS)) out = out.split(k).join(v);
  return out;
}

function splitFrontmatter(raw) {
  const m = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/.exec(raw);
  if (!m) throw new Error("Blog post is missing YAML frontmatter");
  return { fm: parseYaml(m[1]) || {}, body: m[2] || "" };
}

function toDateString(d) {
  if (!d) return "";
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

/** Markdown → HTML, with responsive tables and safe external links */
export function renderMarkdown(md) {
  let html = marked.parse(resolvePlaceholders(md), { gfm: true, async: false });
  html = html
    .replace(/<table>/g, '<div class="blog-table"><table>')
    .replace(/<\/table>/g, "</table></div>")
    .replace(/<a href="(https?:\/\/[^"]+)"/g, (full, href) =>
      href.startsWith(SITE_URL) ? full : `<a href="${href}" target="_blank" rel="noopener"`
    );
  return html;
}

export function postUrl(post) {
  return `/${post.lang}/blog/${post.slug}`;
}

export function categoryUrl(lang, category) {
  return `/${lang}/blog/${UI[lang].categoryPath}/${slugify(category)}`;
}

/** Parse one Markdown file into a post object */
export function parsePost(raw, sourceName = "") {
  const { fm, body } = splitFrontmatter(raw);
  const lang = fm.lang === "es" ? "es" : "en";
  if (!fm.slug) throw new Error(`Blog post ${sourceName} has no slug`);
  const words = body.replace(/[#>*|`_\-\[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
  const cta = fm.cta || {};
  return {
    lang,
    translationKey: fm.translationKey || fm.slug,
    slug: String(fm.slug),
    title: fm.title || "",
    metaTitle: fm.metaTitle || fm.title || "",
    metaDescription: fm.metaDescription || fm.excerpt || "",
    excerpt: fm.excerpt || "",
    category: fm.category || "",
    categorySlug: slugify(fm.category || ""),
    tags: fm.tags || [],
    destinations: fm.destinations || [],
    primaryKeyword: fm.primaryKeyword || "",
    author: fm.author || "Equipo Margea Travel",
    datePublished: toDateString(fm.datePublished),
    dateModified: toDateString(fm.dateModified || fm.datePublished),
    readingMinutes: fm.readingMinutes || Math.max(3, Math.round(words / 220)),
    coverImage: {
      src: resolvePlaceholders(fm.coverImage?.src || ""),
      alt: fm.coverImage?.alt || fm.title || "",
    },
    tldr: fm.tldr || [],
    cta: {
      type: cta.type || "stays",
      text: cta.text || "",
      button: cta.button || cta.text || "",
      url: resolvePlaceholders(cta.url || "/stays"),
      whatsapp: cta.whatsapp || WHATSAPP_URL,
    },
    faq: (fm.faq || []).map((f) => ({ q: String(f.q || ""), a: String(f.a || "") })),
    sources: (fm.sources || []).map((s) => ({ url: s.url, title: s.title || s.supports || s.url })),
    bodyHtml: renderMarkdown(body),
    wordCount: words,
  };
}

export function sortPosts(posts) {
  return [...posts].sort((a, b) => (b.datePublished || "").localeCompare(a.datePublished || ""));
}

export function findTranslation(posts, post) {
  return posts.find((p) => p.translationKey === post.translationKey && p.lang !== post.lang) || null;
}

export function relatedPosts(posts, post, n = 3) {
  const same = posts.filter((p) => p.lang === post.lang && p.slug !== post.slug);
  const scored = same.map((p) => ({
    p,
    s:
      (p.category === post.category ? 2 : 0) +
      p.destinations.filter((d) => post.destinations.includes(d)).length,
  }));
  return scored.sort((a, b) => b.s - a.s || b.p.datePublished.localeCompare(a.p.datePublished)).slice(0, n).map((x) => x.p);
}

export function absoluteImage(src) {
  if (!src) return `${SITE_URL}/og-image-v3.jpg`;
  return src.startsWith("http") ? src : `${SITE_URL}${src}`;
}

/** JSON-LD: BlogPosting + FAQPage + BreadcrumbList */
export function postJsonLd(post) {
  const t = UI[post.lang];
  const url = `${SITE_URL}${postUrl(post)}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.metaDescription,
      image: absoluteImage(post.coverImage.src),
      datePublished: post.datePublished,
      dateModified: post.dateModified,
      inLanguage: post.lang === "es" ? "es-MX" : "en",
      author: { "@type": "Organization", name: "Margea Travel", url: SITE_URL },
      publisher: {
        "@type": "Organization",
        name: "Margea Travel",
        logo: { "@type": "ImageObject", url: LOGO_URL },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      keywords: [post.primaryKeyword, ...post.tags].filter(Boolean).join(", "),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.home, item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: t.blog, item: `${SITE_URL}/${post.lang}/blog` },
        { "@type": "ListItem", position: 3, name: post.category, item: `${SITE_URL}${categoryUrl(post.lang, post.category)}` },
        { "@type": "ListItem", position: 4, name: post.title, item: url },
      ],
    },
  ];
  if (post.faq.length) {
    ld.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: post.lang === "es" ? "es-MX" : "en",
      mainEntity: post.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }
  return ld;
}

export function formatDate(date, lang) {
  if (!date) return "";
  return new Date(`${date}T12:00:00`).toLocaleDateString(lang === "es" ? "es-MX" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

# Cómo funciona el blog de margeatravel.com (ya implementado)

Repo: `margeatravel/margea-travel-official` (React + Vite, desplegado en Vercel desde `main`).

## Dónde viven los posts
- `content/blog/es/<slug-es>.md` y `content/blog/en/<slug-en>.md` — Markdown con frontmatter YAML (formato: `assets/plantilla-post.md`).
- Ambos idiomas comparten `translationKey`; así se generan los `hreflang` y el botón "Read in English / Leer en español".
- Archivos que empiezan con `_` se ignoran (borradores).
- Un archivo nuevo = un post nuevo al desplegar. No hay que tocar código, sitemap ni llms.txt.

## Qué hace el sitio con cada post
- `src/lib/blog-core.js` lee el frontmatter, convierte el Markdown (tablas incluidas) a HTML y reemplaza los marcadores `{{URL_...}}`.
- Rutas: `/es/blog`, `/en/blog`, `/es/blog/categoria/<cat>`, `/en/blog/category/<cat>`, `/es/blog/<slug>`, `/en/blog/<slug>`. Las viejas `/blog/...` redirigen.
- Plantilla del post: breadcrumb → H1 → autor + "Actualizado" + minutos → portada → caja "En resumen" (`tldr`) → cuerpo → bloque CTA con botón y WhatsApp → FAQ (`<details>`, el texto está en el HTML) → fuentes → relacionados.
- Schema JSON-LD automático: `BlogPosting`, `FAQPage`, `BreadcrumbList`. El sitio global tiene `TravelAgency`.
- El home muestra los posts del idioma actual en un carrusel.

## HTML para Google y las IAs (prerender)
- `npm run build` = `vite build` + `scripts/prerender-blog.mjs`.
- El script genera `dist/<lang>/blog/.../index.html` con el artículo completo, `<title>`, meta, canonical, `hreflang`, OG y JSON-LD, para que GPTBot, ClaudeBot y PerplexityBot (que no ejecutan JavaScript) lean todo.
- También agrega los posts a `dist/sitemap.xml` (con `lastmod` y alternos de idioma) y a `dist/llms.txt`.
- `vercel.json` sirve esos HTML para `/es/blog/*` y `/en/blog/*`.
- Prueba: `curl https://www.margeatravel.com/es/blog/<slug>` debe devolver el texto completo.

## Campos que usa el sitio
`lang, translationKey, slug, title, metaTitle, metaDescription, excerpt, category, tags, destinations, primaryKeyword, author, datePublished, dateModified, readingMinutes, coverImage.src, coverImage.alt, tldr[], cta{type,text,button,url,whatsapp}, faq[{q,a}], sources[{url,title}]`.
No se publican: `secondaryKeywords, inlineImages, internalLinks, relatedPostsFuturos, reviewNotes`, ni `coverImage.idea`.

## Categorías (usa exactamente estos nombres)
| ES | EN |
|---|---|
| Destinos | Destinations |
| Dónde hospedarse | Where to Stay |
| Tours y atracciones | Tours & Attractions |
| Planeación | Planning |
| Temporadas y clima | Seasons & Weather |
| Tipos de viaje | Travel Styles |
| Gastronomía y cultura | Food & Culture |
| Propietarios | Property Owners |
| Dinero | Money |

## Pendiente fuera del código
- Enviar `https://www.margeatravel.com/sitemap.xml` a Google Search Console y Bing Webmaster Tools.
- GA4: eventos de clic en CTA y WhatsApp con origen "blog".
- Revisar cada 3 meses los posts con impresiones y bajo CTR; actualizar `dateModified` cuando cambien datos.

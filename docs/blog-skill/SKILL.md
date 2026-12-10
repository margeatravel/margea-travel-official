---
name: margea-blog-seo
description: Escribe y publica blogs bilingües (ES + EN) de turismo en la Riviera Maya para Margea Travel en margeatravel.com, optimizados para SEO y GEO. Usar cuando Santiago pida un blog, artículo o post para Margea, el siguiente blog, ideas de temas, o la tarea diaria del blog.
---

# Margea Travel — Blog SEO + GEO (bilingüe)

Margea Travel es agencia de viajes y administradora de rentas vacacionales en la Riviera Maya (Cancún → Tulum), de Santiago Castilla. En margeatravel.com se reservan directo estancias, tours, yates, transporte y concierge.

**Objetivo de cada blog:** capturar búsquedas de viajeros (Google + respuestas de IA), resolverles la duda mejor que nadie y llevarlos a reservar en la página. El blog es la puerta; la reserva directa es la meta.

## Antes de escribir — lee siempre

1. `references/marca.md` — datos de Margea, servicios reales, CTAs con rutas reales, fotos verificadas, lo que NO se puede inventar.
2. `references/seo-geo.md` — reglas de SEO y GEO (el corazón del skill).
3. `references/temas.md` — universo de temas, pilares y clusters ES/EN.
4. `assets/plantilla-post.md` — formato exacto de los archivos.
5. `references/implementacion-blog.md` — cómo el sitio publica los archivos (rutas, campos, categorías).

Estos archivos viven en el repo `margeatravel/margea-travel-official`, carpeta `docs/blog-skill/`. Si el repo no está en la sesión, agrégalo (`add_repo`, acceso push) y clónalo.

## Inputs

Santiago puede dar un tema, una keyword, un destino, una temporada, o solo "el siguiente blog".

- **Tema o keyword dados** → úsalos; tú defines pilar, keyword principal, ángulo y CTA.
- **"El siguiente blog" / sin tema / tarea diaria** → elige desde `references/temas.md`, priorizando: (1) temporada próxima (6–10 semanas antes, ver calendario en temas.md), (2) pilares con menos artículos, (3) keywords con intención de reserva cercana. Escribe sin esperar confirmación.
- **"Dame ideas"** → lista de 8–12 temas con keyword ES/EN, pilar, intención y CTA; no escribas artículos.

No pidas datos que este skill ya tiene. Si falta un dato de Margea que el artículo necesita, no lo inventes: déjalo fuera del cuerpo y ponlo en `reviewNotes` como **[CONFIRMAR CON MARGEA]**.

## Evitar repetir y canibalizar

Antes de elegir keyword principal, lista `content/blog/es/` y `content/blog/en/` y lee el `primaryKeyword` de cada archivo. Revisa también los PR abiertos con rama `blog-*` (`gh pr list --search "head:blog-"`).

Ningún blog repite la keyword principal de otro. Si el tema se parece, cambia el ángulo (ej. "mejores cenotes cerca de Tulum" vs. "cenotes para ir con niños") y enlaza entre ambos.

## Flujo

### 1. Investigación (obligatoria, con WebSearch)
- Busca la keyword ES y EN. Mira qué rankea, qué formato gana, qué preguntas relacionadas salen y qué les falta a esos artículos. Tu artículo debe cubrir eso + lo que falta.
- Verifica todo dato factual y cambiante con fuentes oficiales o confiables (INAH, CONANP, SEMAR, DOF, gobierno de Quintana Roo, aeropuertos, ADO, Tren Maya). Guarda URL + dato.
- Nunca inventes precios, horarios ni estadísticas. Si no se puede verificar, no va, o va como "aprox." con fuente y fecha.

### 2. Ficha estratégica (mental, no se entrega)
Pilar · tipo (pilar o cluster) · intención · keyword ES + EN (no traducción literal) · 6–10 secundarias por idioma · 4–6 preguntas long-tail · entidades · CTA · 2–4 enlaces internos.

### 3. Escritura — sigue `references/seo-geo.md` al pie de la letra
- Respuesta directa en las primeras 40–60 palabras, con la keyword en **negritas**.
- Caja `tldr` de 3–5 viñetas con datos.
- H2 en forma de pregunta real; cada sección se entiende sola.
- Datos concretos (km y minutos, precios con fecha, horarios) con fuente.
- Al menos una tabla.
- Experiencia local, errores comunes, contras honestos.
- FAQ de 4–6 preguntas en el frontmatter (no repetir en el cuerpo).
- Margea entra en el último 20%: frase de entidad + máximo 2 menciones útiles + CTA final con WhatsApp.
- Largo total visible (cuerpo + resumen + FAQ): pilar 1,500–2,200 palabras; cluster 900–1,400.

### 4. Versión en inglés
No es traducción: keyword EN propia, slug propio, USD (≈ MXN con fecha), millas + km, "Cancun/Tulum" sin acento en títulos y keywords, dudas del viajero de EE.UU./Canadá (seguridad, propinas, pesos vs dólares, documentos). Mismo `translationKey`.

### 5. Foto
Usa solo una imagen que hayas **visto** con Read y que muestre lo que dice el artículo (ver `marca.md › Fotos`). Los nombres de archivo del repo no son confiables.

### 6. Control de calidad (cuéntalo con código, no a ojo)
- [ ] Keyword en: metaTitle, H1, primeras 60 palabras, 2+ H2, slug, metaDescription, alt (ES y EN)
- [ ] metaTitle 50–60 car. · metaDescription 140–160 · excerpt ≤ 200 · title ≤ 65
- [ ] Respuesta directa + tldr + tabla + FAQ + fuentes
- [ ] Cada dato con fuente verificada en esta sesión; datos cambiantes con "(dato a [mes año])"
- [ ] Cero datos inventados de Margea
- [ ] 2–4 enlaces internos que existen + 1–3 externos a fuentes oficiales
- [ ] Categoría exacta de la tabla de `implementacion-blog.md`
- [ ] No canibaliza un post existente
- [ ] `npm run build` pasa y `dist/<lang>/blog/<slug>/index.html` contiene el texto completo

## Entrega

1. Crea `content/blog/es/<slug-es>.md` y `content/blog/en/<slug-en>.md` (y la foto en `public/blog/` si es nueva).
2. `npm install` (si hace falta) y `npm run build`.
3. Rama `blog-<AAAA-MM-DD>`, commit, push y PR hacia `main` con `gh`. En la descripción del PR: tema, keyword ES/EN, CTA, foto usada y cualquier `[CONFIRMAR CON MARGEA]`.
4. Si Santiago lo pidió en el chat y dice "súbelo", fusiona a `main`; si es la tarea diaria, deja el PR para que él lo apruebe.
5. En el chat: 3–4 líneas en español (tema, keyword ES/EN, CTA, link al PR o a los posts publicados, datos por confirmar).

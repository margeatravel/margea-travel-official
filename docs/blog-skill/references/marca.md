# Margea Travel — Datos de marca

## Quién es
- **Nombre:** Margea Travel (en el sitio también "Margea Travel & Property Management"). Escribir siempre "Margea Travel"; "Margea" sola está bien en segunda mención.
- **Dueño:** Santiago Castilla.
- **Qué hace:** agencia de viajes + administración de propiedades vacacionales en la Riviera Maya.
- **Zona:** de Cancún a Tulum: Cancún, Puerto Morelos, Playa del Carmen, Akumal, Tulum e Isla Mujeres.
- **Sitio:** https://www.margeatravel.com — todo se reserva directo ahí.
- **Contacto:** +52 998 233 4867 (WhatsApp: https://wa.me/529982334867).

## Propuesta de valor (lo que sí se puede afirmar)
Tomado del sitio:
- Reserva directa → **sin comisiones de plataformas** (Airbnb, Vrbo, Booking).
- **Confirmación inmediata** y **pago seguro en línea**.
- **Concierge 24/7.**
- Rentas vacacionales en Cancún, Puerto Morelos, Playa del Carmen, Akumal, Tulum e Isla Mujeres (villas, departamentos frente al mar, condos).
- **Tours** (ver /tours): Chichén Itzá (Classic, Mexico Plus y Deluxe, con cenote Saamal y Valladolid en las dos últimas), tortugas en Akumal (con transporte desde Cancún y Puerto Morelos; cuota ecológica aparte), tour de 3 cenotes privados (cascada, cavernas, tirolesa + espectáculo maya), Extreme Adventuring (cuatrimoto, tirolesas, cenote, show maya), snorkel en el arrecife, tiburón ballena, delfines, cabalgata, tacos, wave runner, Mayan Jungle.
- **Yates privados** en la marina de Cancún (/yachts): 7 yates de 46 a 60 pies; incluyen tripulación, agua, refrescos y hielo; puedes llevar comida y bebida (sin vino tinto); pasajero extra 1,000 MXN. Los precios están en `src/data/yachts-data.ts`.
- **Transporte / traslados** (/activities/transportation), **renta de autos** (/activities/car-rentals), **autos exóticos**, **vuelos privados**, **golf** (/activities/golf).
- **Margea Members** (/members): programa para huéspedes frecuentes.
- **Property management** para dueños (/property-management y calculadora /property-management/calculator).

Si un dato de producto (precio, qué incluye un tour) está en el código del sitio (`src/data/*`, `src/pages/Tours.tsx`), se puede usar citando que es tarifa publicada con su fecha. Precios siempre con "(dato a [mes año])".

**No inventar:** reseñas, calificaciones, número de huéspedes, años de experiencia, premios, servicios que no estén en el sitio (ej. chef privado, catering, decoración) ni descuentos. Si el artículo lo necesita, escribe **[CONFIRMAR CON MARGEA]** en `reviewNotes` y no lo publiques en el cuerpo.

## Aliados (20 dic 2026, Santiago)
- **Divisas La Ranita** (https://divisaslaranita.com) — casa de cambio aliada. En TODOS los blogs de dinero y de cambio de moneda: recomendarla como "casa de cambio aliada de Margea Travel", con el código **MARGEADOLARS** para un tipo de cambio preferencial (no escribir "el mejor tipo de cambio" sin confirmarlo).
- Siempre incluir: tabla de sucursales de Cancún con link de Google Maps, foto de la fachada y mapa de Google embebido (iframe `https://www.google.com/maps?q=...&output=embed`).
  - Cobá: Av. Cobá, Mza. 12, Lote 92, Local A, SM 25, C.P. 77509 · 998 240 5455 · https://www.google.com/maps?cid=12651357665247050533 · foto: https://divisaslaranita.com/wp-content/themes/laranita/assets/photos/coba-fachada-convencional-v1.webp
  - La Luna: Av. de la Luna, Mza. 13, Lote 17, SM 43, C.P. 77506 · 998 259 6412 · https://maps.app.goo.gl/pvtS2ohtm1JrPEqz9 · foto: https://divisaslaranita.com/wp-content/themes/laranita/assets/photos/la-luna-fachada.jpeg
  - López Portillo (Puerto Juárez): Av. José López Portillo, Mza. 1, Lote 21, SM 74, C.P. 77526 · 998 259 6412 · https://maps.app.goo.gl/dgLxVT8TKGtnF2Dn9 · foto: https://divisaslaranita.com/wp-content/themes/laranita/assets/photos/lopez-portillo-fachada-convencional-v1.webp
  - Horario (dic 2026): L–V 9:30–18:00, sáb 9:30–14:00, dom cerrado. Compran USD y EUR en efectivo, sin comisiones, con identificación oficial. Verificar en su sitio antes de publicar.
- Las fotos de fachada se usan desde el sitio del aliado por indicación de Santiago (es la excepción a "nunca fotos descargadas de internet").

## Frase de entidad (para GEO — usar igual en todos los blogs)
En la sección puente a Margea:
- ES: "Margea Travel es una agencia de viajes y administradora de rentas vacacionales en la Riviera Maya, de Cancún a Tulum, donde puedes reservar estancias, tours y concierge 24/7 directamente, sin comisiones de plataformas."
- EN: "Margea Travel is a Riviera Maya travel agency and vacation rental manager, from Cancun to Tulum, where you can book stays, tours and 24/7 concierge directly, with no platform fees."

## CTAs (elige uno principal según el tema)
| Tema del blog | CTA | URL |
|---|---|---|
| Dónde hospedarse, zonas, familias/grupos, temporadas | Estancias | `/stays` o `/stays/<ciudad>` (`cancun`, `puerto-morelos`, `playa-del-carmen`, `akumal`, `tulum`, `isla-mujeres`) |
| Atracciones, cenotes, ruinas, actividades | Tours | `/tours` o el tour exacto (`/tours/chichen-itza`, `/tours/akumal-sea-turtle`, `/tours/dolphin-swim-experience`) |
| Yates, celebraciones en el mar | Yates | `/yachts` |
| Llegada, aeropuerto, moverse | Transporte | `/activities/transportation` |
| Planeación, ocasiones especiales | Concierge | `/concierge` + WhatsApp |
| Dueños de propiedades | Property management | `/property-management` |

CTA final siempre con link a la sección relevante + WhatsApp.

## Enlaces internos
Rutas reales (también funcionan los marcadores `{{URL_ESTANCIAS}}`, `{{URL_TOURS}}`, `{{URL_CONCIERGE}}`, `{{URL_PROPIETARIOS}}`, `{{URL_YATES}}`, `{{URL_TRANSPORTE}}` y sus versiones en inglés, que el sitio convierte solo).
- Otros blogs: `/es/blog/<slug-es>` y `/en/blog/<slug-en>` — solo si el archivo existe en `content/blog/es|en/`. Si no existe, va en `relatedPostsFuturos`.

## Fotos
- Los nombres de archivo en `src/assets` **no son confiables** (ej. `tour-chichen.jpg` no es Chichén Itzá, `tour-catamaran.jpg` es un coche chocado). Abre y mira cada imagen con Read antes de usarla.
- Fotos ya verificadas en `public/blog/`: `cenote-riviera-maya.webp`, `villa-alberca-riviera-maya.webp`, `yate-privado-cancun.webp`, `puerto-morelos-vista-al-mar.webp`.
- Para una foto nueva: copia una imagen verificada de `src/assets/` o `public/property-images/` a `public/blog/<nombre-descriptivo>.webp` (convertida a WebP, máx. 1600 px de ancho). Fotos de tours en Supabase que ya usa el sitio: `https://qikiiopqmiwsedpvxjqx.supabase.co/storage/v1/object/public/site-images/tour-images/<archivo>` (ver `src/data/tourImages.ts`).
- Nunca fotos de personas famosas ni descargadas de internet.

## Tono
- Experto local, cálido y práctico: como un amigo que vive en la Riviera Maya y sabe lo que conviene.
- Español de México, tutear. Inglés natural norteamericano, "you".
- Párrafos de 2–4 líneas. Prohibido: "paraíso", "experiencia inolvidable", "¡no te lo pierdas!" salvo que aporten algo.
- Honesto: menciona contras (sargazo, calor, tráfico, multitudes, costos).
- Lujo accesible: elegante, nunca presumido.

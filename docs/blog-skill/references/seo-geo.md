# Reglas SEO + GEO

SEO = rankear en Google. GEO (Generative Engine Optimization) = que ChatGPT, Gemini, Perplexity y los AI Overviews de Google **citen** el artículo y mencionen a Margea Travel. Se escribe para ambos a la vez; casi todo lo que sirve para uno sirve para el otro.

## 1. Estructura obligatoria del artículo

```
H1 (keyword principal, ≤ 65 car.)

Párrafo de respuesta directa (40–60 palabras): responde la pregunta del título
en la primera frase, con datos concretos. Sin "En este artículo...".

> **En resumen** (ES) / **Key takeaways** (EN)
> - 3–5 viñetas autosuficientes con datos (estas se citan muchísimo)

## H2 pregunta o tema 1
## H2 pregunta o tema 2 (con tabla)
## H2 ...
## H2 consejos locales / errores comunes
## H2 puente a Margea (último 20%)
## Preguntas frecuentes (las FAQs van en el frontmatter; el sitio las renderiza)
Cierre + CTA
```

## 2. Reglas de redacción GEO

1. **Respuesta primero.** Cada H2 abre con 1–2 frases que responden por sí solas; luego se desarrolla. Las IAs extraen el primer párrafo de cada sección.
2. **Secciones autosuficientes.** Nada de "como dijimos arriba" o "este lugar" sin nombrarlo. Repite el nombre de la entidad (ej. "El Cenote Dos Ojos está a 20 km de Tulum...").
3. **Datos específicos y verificables.** "A 130 km de Cancún (unas 2 horas por la carretera 307)" gana a "no muy lejos". Números, fechas, precios, distancias, horarios. Cada dato cambiante con su fecha: "(precio a diciembre 2026)".
4. **Cita fuentes con nombre.** "Según el INAH..." / "De acuerdo con la Red de Monitoreo del Sargazo..." + enlace externo. Las IAs confían más en contenido que cita autoridades.
5. **Formato extraíble:** tablas comparativas, listas numeradas para pasos/rankings, definiciones de una línea ("Un cenote es..."). Mínimo una tabla por artículo.
6. **H2 como preguntas reales** que la gente escribe o le dice a un asistente: "¿Cuál es la mejor zona para hospedarse en Tulum?", "Is Tulum safe for tourists?".
7. **Ganancia de información (E-E-A-T):** incluye algo que los artículos que ya rankean no tienen: tip local, horario para evitar multitudes, qué llevar, error común, comparación honesta, costo real total. Escribe desde la experiencia ("Desde Margea solemos recomendar...", "Lo que nos preguntan más los huéspedes es...") sin inventar anécdotas específicas.
8. **Entidades nombradas:** menciona lugares, organismos y atracciones con su nombre completo la primera vez (Parque Nacional Tulum, Zona Arqueológica de Cobá, Aeropuerto Internacional de Tulum Felipe Carrillo Puerto). Ayuda al grafo de conocimiento.
9. **Frase de entidad de Margea** (ver `marca.md`) en la sección puente, igual en todos los blogs.
10. **Lenguaje conversacional en las FAQ:** pregunta como la diría alguien en voz alta; respuesta de 40–80 palabras, completa sin necesidad del artículo.

## 3. Reglas SEO on-page

| Elemento | Regla |
|---|---|
| Keyword principal | Meta título (al inicio), H1, primeras 60 palabras, 2+ H2 (textual o mínima variación), slug, meta descripción, alt de imagen, 3–6 veces más en el cuerpo de forma natural |
| Secundarias | Repartidas en H2/H3 y cuerpo; sinónimos y variantes (hospedarse/quedarse/dónde dormir; rentas vacacionales/Airbnb/casas de renta) |
| Long-tails | Como H3 o FAQ, en forma de pregunta |
| Meta título | 50–60 car., keyword primero, termina en ` \| Margea Travel` si cabe |
| Meta descripción | 140–160 car., responde + beneficio + CTA suave, incluye keyword |
| Slug | minúsculas, sin acentos, guiones, 3–6 palabras, keyword primero, sin años (para que no caduque) |
| Año en título | Solo si la intención lo pide ("qué hacer en Tulum 2027"); en ese caso `dateModified` se actualiza cada año |
| Enlaces internos | 2–4: 1 a la sección de reserva relevante + 1–3 a otros blogs (anchor descriptivo, nunca "aquí") |
| Enlaces externos | 1–3 a fuentes oficiales (INAH, CONANP, SEMAR, gobierno de Quintana Roo, aeropuertos, ADO, Tren Maya) |
| Imagen | Idea de portada + alt descriptivo con keyword; sugerir 2–3 imágenes internas con alt |

## 4. Keywords por idioma
- La keyword EN no es la traducción: "dónde hospedarse en Tulum" ↔ "where to stay in Tulum"; "qué hacer en Playa del Carmen" ↔ "things to do in Playa del Carmen"; "Airbnb en Tulum" ↔ "Tulum vacation rentals".
- Mezcla coloquial + formal (ES): "Airbnb en Cancún" y "rentas vacacionales en Cancún"; "playa sin sargazo" y "temporada de sargazo".
- Todas las keywords son hipótesis cualitativas (no hay herramienta de volúmenes). Si Santiago comparte datos de Search Console, Keyword Planner o similar, úsalos.

## 5. Intención → formato
| Intención | Formato ganador |
|---|---|
| "qué hacer en / things to do" | Lista numerada con mini ficha por punto (qué es, distancia, costo, tip) |
| "dónde hospedarse / where to stay" | Comparativa por zonas con tabla (ideal para / pros / contras / precio aprox.) |
| "X vs Y" | Tabla comparativa + veredicto por tipo de viajero |
| "cómo llegar / how to get" | Pasos + tabla de opciones (tiempo, costo, pros) |
| "mejor época / best time" | Tabla por mes (clima, lluvia, sargazo, precios, multitudes) |
| "itinerario X días" | Día por día con horarios y tabla resumen |
| "¿es seguro? / is it safe?" | Respuesta honesta y matizada + consejos prácticos + fuentes oficiales |

## 6. Frontmatter que alimenta el schema
El sitio genera automáticamente BlogPosting, FAQPage y BreadcrumbList a partir del frontmatter (ver `implementacion-blog.md`). Por eso las FAQ, fechas, autor e imagen van completas en el frontmatter, no solo en el cuerpo.

## 7. Prohibido
- Inventar datos, precios, reseñas, anécdotas con nombres o estadísticas.
- Keyword stuffing o frases que suenan a robot.
- Copiar estructura o párrafos de otros artículos.
- Contenido genérico que podría ser de cualquier destino.
- Hablar mal de destinos o competidores por nombre; comparar tipos de opción (hotel vs renta vacacional, tour grupal vs privado).

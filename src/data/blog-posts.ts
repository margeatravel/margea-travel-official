import tourCenoteWaterfall from "@/assets/tour-cenote-waterfall.jpg";
import tourChichen from "@/assets/tour-chichen.jpg";
import tourPuertoMorelosBeach from "@/assets/tour-puerto-morelos-beach.jpg";
import tourSnorkelReef from "@/assets/tour-snorkel-reef.jpg";
import stayVilla from "@/assets/stay-villa.jpg";
import tourCatamaran from "@/assets/tour-catamaran.jpg";

/**
 * Margea blog posts.
 * To add a post: copy one object, change the slug, image, date and the en/es text.
 * Newest posts (by date) appear first on /blog and in the home carousel.
 */

export type BlogSection = { heading?: string; paragraphs: string[] };

export type BlogContent = {
  title: string;
  excerpt: string;
  category: string;
  sections: BlogSection[];
};

export type BlogPost = {
  slug: string;
  image: string;
  date: string; // YYYY-MM-DD
  readMinutes: number;
  cta?: { to: string; en: string; es: string };
  en: BlogContent;
  es: BlogContent;
};

export const blogPosts: BlogPost[] = [
  {
    slug: "best-cenotes-riviera-maya",
    image: tourCenoteWaterfall,
    date: "2026-12-10",
    readMinutes: 5,
    cta: { to: "/tours", en: "See our cenote tours", es: "Ver tours de cenotes" },
    en: {
      title: "Cenotes in Riviera Maya: How to Choose the Right One",
      excerpt: "Open, semi-open or cave cenotes? A quick guide to picking the swim that fits your trip.",
      category: "Nature",
      sections: [
        {
          paragraphs: [
            "Cenotes are natural sinkholes filled with crystal-clear fresh water, formed when the limestone of the Yucatán Peninsula collapsed over underground rivers. For the ancient Maya they were sacred; for visitors today they are one of the most unforgettable swims in Mexico.",
          ],
        },
        {
          heading: "Open, semi-open or cave",
          paragraphs: [
            "Open cenotes look like natural pools under the sky — great for families and first-timers. Semi-open cenotes mix sunlight with rock ceilings and stalactites. Cave cenotes are fully underground, cooler and dramatic, ideal for travelers looking for something different.",
          ],
        },
        {
          heading: "Tips before you go",
          paragraphs: [
            "Bring biodegradable sunscreen (or skip it — many cenotes require a rinse before entering), water shoes and a waterproof phone case. Go early in the morning to enjoy the water with fewer people.",
            "Our boutique cenote experience visits three private cenotes — one with a waterfall, one with caverns and one with a zipline — so you can try every style in a single morning.",
          ],
        },
      ],
    },
    es: {
      title: "Cenotes en Riviera Maya: Cómo Elegir el Ideal",
      excerpt: "¿Abierto, semiabierto o de caverna? Una guía rápida para elegir el cenote perfecto para tu viaje.",
      category: "Naturaleza",
      sections: [
        {
          paragraphs: [
            "Los cenotes son pozos naturales de agua dulce cristalina, formados cuando la piedra caliza de la Península de Yucatán se colapsó sobre ríos subterráneos. Para los mayas eran sagrados; hoy son uno de los nados más inolvidables de México.",
          ],
        },
        {
          heading: "Abierto, semiabierto o de caverna",
          paragraphs: [
            "Los cenotes abiertos parecen albercas naturales al aire libre, perfectos para familias y primerizos. Los semiabiertos combinan luz natural con techos de roca y estalactitas. Los de caverna son totalmente subterráneos, más frescos e impresionantes.",
          ],
        },
        {
          heading: "Tips antes de ir",
          paragraphs: [
            "Lleva bloqueador biodegradable (o mejor no uses — muchos cenotes piden ducharse antes de entrar), zapatos de agua y una funda impermeable para tu celular. Ve temprano para disfrutar con menos gente.",
            "Nuestra experiencia boutique visita tres cenotes privados — con cascada, con cavernas y con tirolesa — para que conozcas todos los estilos en una sola mañana.",
          ],
        },
      ],
    },
  },
  {
    slug: "chichen-itza-day-trip-tips",
    image: tourChichen,
    date: "2026-12-08",
    readMinutes: 6,
    cta: { to: "/tours/chichen-itza", en: "Book the Chichén Itzá tour", es: "Reserva el tour a Chichén Itzá" },
    en: {
      title: "Chichén Itzá Day Trip: What to Know Before You Go",
      excerpt: "Timing, what to wear and how to combine the pyramid with a cenote and Valladolid.",
      category: "Culture",
      sections: [
        {
          paragraphs: [
            "Chichén Itzá is one of the New Seven Wonders of the World and the most visited archaeological site in Mexico. From Cancún or the Riviera Maya it is a full-day trip, so a little planning goes a long way.",
          ],
        },
        {
          heading: "Leave early",
          paragraphs: [
            "The site gets hot and busy by midday. Leaving early lets you see El Castillo, the Great Ball Court and the Temple of the Warriors with softer light and smaller crowds.",
          ],
        },
        {
          heading: "What to bring",
          paragraphs: [
            "Comfortable shoes, a hat, sunscreen, water and some cash for souvenirs. There is very little shade inside the site.",
          ],
        },
        {
          heading: "Make it a full day",
          paragraphs: [
            "Most tours add a swim in a nearby cenote and a stop in the colonial town of Valladolid. With private transportation you travel at your own pace and avoid the big-bus rush.",
          ],
        },
      ],
    },
    es: {
      title: "Viaje a Chichén Itzá: Lo que Debes Saber",
      excerpt: "Horarios, qué llevar y cómo combinar la pirámide con un cenote y Valladolid.",
      category: "Cultura",
      sections: [
        {
          paragraphs: [
            "Chichén Itzá es una de las Nuevas Siete Maravillas del Mundo y la zona arqueológica más visitada de México. Desde Cancún o la Riviera Maya es un viaje de día completo, así que vale la pena planearlo.",
          ],
        },
        {
          heading: "Sal temprano",
          paragraphs: [
            "Al mediodía hace mucho calor y hay más gente. Llegar temprano te permite ver El Castillo, el Gran Juego de Pelota y el Templo de los Guerreros con mejor luz y menos multitudes.",
          ],
        },
        {
          heading: "Qué llevar",
          paragraphs: [
            "Zapatos cómodos, gorra, bloqueador, agua y algo de efectivo para souvenirs. Dentro del sitio hay muy poca sombra.",
          ],
        },
        {
          heading: "Aprovecha el día completo",
          paragraphs: [
            "La mayoría de los tours incluyen nadar en un cenote cercano y una parada en el pueblo colonial de Valladolid. Con transporte privado viajas a tu ritmo y evitas los autobuses llenos.",
          ],
        },
      ],
    },
  },
  {
    slug: "puerto-morelos-guide",
    image: tourPuertoMorelosBeach,
    date: "2026-12-05",
    readMinutes: 4,
    cta: { to: "/stays/puerto-morelos", en: "Stays in Puerto Morelos", es: "Alojamientos en Puerto Morelos" },
    en: {
      title: "Puerto Morelos: The Quiet Fishing Town Between Cancún and Playa",
      excerpt: "Why more travelers are choosing this laid-back beach town for their Caribbean stay.",
      category: "Destinations",
      sections: [
        {
          paragraphs: [
            "Halfway between Cancún and Playa del Carmen, Puerto Morelos keeps the feel of a small fishing village: a leaning lighthouse, a walkable town square and calm turquoise water protected by the reef.",
          ],
        },
        {
          heading: "Snorkel right off the coast",
          paragraphs: [
            "The town sits in front of a protected national marine park, part of the Mesoamerican Reef. Short boat rides take you to coral, colorful fish and, often, sea turtles.",
          ],
        },
        {
          heading: "Close to everything",
          paragraphs: [
            "You are only minutes from Cancún airport and an easy drive to Playa del Carmen, cenotes and the Ruta de los Cenotes — perfect for families and remote workers who want calm without being isolated.",
          ],
        },
      ],
    },
    es: {
      title: "Puerto Morelos: El Pueblo Tranquilo entre Cancún y Playa",
      excerpt: "Por qué cada vez más viajeros eligen este relajado pueblo de playa para su estancia en el Caribe.",
      category: "Destinos",
      sections: [
        {
          paragraphs: [
            "A medio camino entre Cancún y Playa del Carmen, Puerto Morelos conserva el ambiente de pueblo pesquero: un faro inclinado, una plaza para caminar y un mar turquesa tranquilo protegido por el arrecife.",
          ],
        },
        {
          heading: "Snorkel frente a la costa",
          paragraphs: [
            "El pueblo está frente a un parque nacional marino protegido, parte del Arrecife Mesoamericano. En un recorrido corto en lancha verás coral, peces de colores y, muchas veces, tortugas.",
          ],
        },
        {
          heading: "Cerca de todo",
          paragraphs: [
            "Estás a minutos del aeropuerto de Cancún y a poca distancia de Playa del Carmen y la Ruta de los Cenotes — ideal para familias y nómadas digitales que buscan tranquilidad sin estar aislados.",
          ],
        },
      ],
    },
  },
  {
    slug: "akumal-sea-turtles",
    image: tourSnorkelReef,
    date: "2026-12-02",
    readMinutes: 4,
    cta: { to: "/tours/akumal-sea-turtle", en: "Book the Akumal turtle tour", es: "Reserva el tour de tortugas en Akumal" },
    en: {
      title: "Swimming with Sea Turtles in Akumal",
      excerpt: "How to see turtles responsibly in one of the best snorkel bays of the Caribbean.",
      category: "Wildlife",
      sections: [
        {
          paragraphs: [
            "Akumal means “place of the turtles” in Maya, and its calm bay is one of the few places where you can snorkel next to green sea turtles feeding on the seagrass.",
          ],
        },
        {
          heading: "Respect the turtles",
          paragraphs: [
            "Keep your distance, never touch or chase them, and don't stand on the seagrass. Going with a certified guide is required in the protected area and makes the experience safer for you and the turtles.",
          ],
        },
        {
          heading: "Make a day of it",
          paragraphs: [
            "Combine the snorkel with lunch by the beach or a nearby cenote. If you want to stay longer, Akumal has beautiful oceanfront condos just steps from the bay.",
          ],
        },
      ],
    },
    es: {
      title: "Nadar con Tortugas en Akumal",
      excerpt: "Cómo ver tortugas de forma responsable en una de las mejores bahías para snorkel del Caribe.",
      category: "Vida Silvestre",
      sections: [
        {
          paragraphs: [
            "Akumal significa “lugar de las tortugas” en maya, y su bahía tranquila es uno de los pocos lugares donde puedes hacer snorkel junto a tortugas verdes alimentándose en los pastos marinos.",
          ],
        },
        {
          heading: "Respeta a las tortugas",
          paragraphs: [
            "Mantén tu distancia, nunca las toques ni las persigas, y no te pares sobre los pastos marinos. Ir con un guía certificado es obligatorio en la zona protegida y hace la experiencia más segura.",
          ],
        },
        {
          heading: "Aprovecha el día",
          paragraphs: [
            "Combina el snorkel con comida frente al mar o un cenote cercano. Si quieres quedarte más, Akumal tiene hermosos condominios frente al mar a pasos de la bahía.",
          ],
        },
      ],
    },
  },
  {
    slug: "why-book-direct",
    image: stayVilla,
    date: "2026-11-28",
    readMinutes: 3,
    cta: { to: "/stays", en: "Browse our stays", es: "Ver alojamientos" },
    en: {
      title: "Why Booking Direct Saves You Money",
      excerpt: "Same property, same host — without the platform fees. Here's how direct booking works.",
      category: "Travel Tips",
      sections: [
        {
          paragraphs: [
            "When you book a vacation rental through a big platform, part of what you pay goes to service fees. Booking directly with the property manager means the same home, the same team and the same care — at a better price.",
          ],
        },
        {
          heading: "What you get with Margea",
          paragraphs: [
            "Instant confirmation, a 24/7 local concierge, and one team to arrange your airport transfer, tours and yacht day. You talk directly to the people who manage the property.",
          ],
        },
        {
          heading: "Returning guest?",
          paragraphs: [
            "Join Margea Members to earn rewards on every stay and get access to member-only rates.",
          ],
        },
      ],
    },
    es: {
      title: "Por Qué Reservar Directo te Ahorra Dinero",
      excerpt: "La misma propiedad, el mismo anfitrión — sin comisiones de plataforma. Así funciona la reserva directa.",
      category: "Tips de Viaje",
      sections: [
        {
          paragraphs: [
            "Cuando reservas una renta vacacional en una plataforma grande, parte de lo que pagas se va en comisiones. Reservar directo con el administrador significa la misma casa, el mismo equipo y la misma atención — a mejor precio.",
          ],
        },
        {
          heading: "Lo que obtienes con Margea",
          paragraphs: [
            "Confirmación inmediata, concierge local 24/7 y un solo equipo para organizar tu traslado del aeropuerto, tours y día en yate. Hablas directamente con quienes administran la propiedad.",
          ],
        },
        {
          heading: "¿Ya te hospedaste con nosotros?",
          paragraphs: [
            "Únete a Margea Members para ganar recompensas en cada estancia y acceder a tarifas exclusivas.",
          ],
        },
      ],
    },
  },
  {
    slug: "private-yacht-day-cancun",
    image: tourCatamaran,
    date: "2026-11-24",
    readMinutes: 4,
    cta: { to: "/yachts", en: "See our yachts", es: "Ver yates" },
    en: {
      title: "Planning a Private Yacht Day in Cancún",
      excerpt: "Isla Mujeres, snorkel stops and sunset — how to plan the perfect day on the water.",
      category: "On the Water",
      sections: [
        {
          paragraphs: [
            "A private yacht is one of the best ways to celebrate in Cancún: birthdays, bachelor parties, family reunions or simply a day away from the crowds.",
          ],
        },
        {
          heading: "Choose your route",
          paragraphs: [
            "The classic route crosses to Isla Mujeres with a stop to snorkel along the way and time to swim in the turquoise shallows. Longer charters let you add lunch on the island or stay for sunset.",
          ],
        },
        {
          heading: "How many hours?",
          paragraphs: [
            "Four hours is enough for a swim and snorkel stop; six to eight hours lets you relax, visit the island and enjoy the trip back without rushing.",
          ],
        },
      ],
    },
    es: {
      title: "Cómo Planear un Día en Yate Privado en Cancún",
      excerpt: "Isla Mujeres, paradas de snorkel y atardecer — cómo planear el día perfecto en el mar.",
      category: "En el Mar",
      sections: [
        {
          paragraphs: [
            "Un yate privado es una de las mejores formas de celebrar en Cancún: cumpleaños, despedidas, reuniones familiares o simplemente un día lejos de las multitudes.",
          ],
        },
        {
          heading: "Elige tu ruta",
          paragraphs: [
            "La ruta clásica cruza a Isla Mujeres con una parada de snorkel y tiempo para nadar en aguas turquesa poco profundas. En charters más largos puedes comer en la isla o quedarte al atardecer.",
          ],
        },
        {
          heading: "¿Cuántas horas?",
          paragraphs: [
            "Cuatro horas alcanzan para nadar y hacer snorkel; de seis a ocho horas te permiten relajarte, visitar la isla y regresar sin prisa.",
          ],
        },
      ],
    },
  },
];

export const sortedBlogPosts = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date));

export const getBlogPost = (slug: string) => blogPosts.find((p) => p.slug === slug);

export const formatBlogDate = (date: string, language: "en" | "es") =>
  new Date(`${date}T12:00:00`).toLocaleDateString(language === "es" ? "es-MX" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

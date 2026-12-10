import tourCenoteWaterfall from "@/assets/tour-cenote-waterfall.jpg";
import stayVilla from "@/assets/stay-villa.jpg";
import yachtGroup from "@/assets/bundle-group.jpg";
import { media } from "@/lib/media";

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
  // ───────────────────────── CENOTES ─────────────────────────
  {
    slug: "best-cenotes-riviera-maya",
    image: tourCenoteWaterfall,
    date: "2026-12-10",
    readMinutes: 7,
    cta: { to: "/tours", en: "See our cenote tours", es: "Ver tours de cenotes" },
    en: {
      title: "Cenotes in Riviera Maya: How to Choose the Right One",
      excerpt: "Open, semi-open or cave cenotes? A complete guide to picking, visiting and enjoying the best cenotes near Cancún.",
      category: "Nature",
      sections: [
        {
          paragraphs: [
            "If there is one experience that sets a trip to Cancún and the Riviera Maya apart from any other beach destination, it is swimming in a cenote. Cenotes are natural sinkholes filled with crystal-clear fresh water, formed when the limestone of the Yucatán Peninsula collapsed over a vast network of underground rivers. There are thousands of them across the region, and no two look the same.",
            "For the ancient Maya, cenotes were sacred: they were the main source of fresh water and were believed to be doorways to the underworld, Xibalbá. Today they are one of the most unforgettable swims in Mexico — cool, calm water, rays of sunlight, stalactites and tree roots hanging from the ceiling. This guide will help you choose the right cenote for your trip and get the most out of your visit.",
          ],
        },
        {
          heading: "The three types of cenotes",
          paragraphs: [
            "Open cenotes look like natural pools under the sky, surrounded by jungle. The water is warmer, there is plenty of light and they are usually the easiest to access, which makes them perfect for families, kids and first-time visitors.",
            "Semi-open cenotes are partly covered by a rock ceiling. Sunlight comes in through an opening and creates the famous light beams that look incredible in photos, especially around midday. They mix the best of both worlds: bright water and dramatic rock formations.",
            "Cave cenotes are fully or mostly underground. They are cooler, quieter and more mysterious, with stalactites, stalagmites and lights that reveal crystal-clear water. They are ideal for travelers looking for something different — and for snorkelers who want to see underwater rock formations.",
          ],
        },
        {
          heading: "Where to find cenotes near Cancún",
          paragraphs: [
            "From Cancún, the closest group of cenotes is the Ruta de los Cenotes, a road that starts in Puerto Morelos and heads inland through the jungle. It is lined with family-run cenotes, many with zip lines, platforms and rope swings, and it is only about 30 to 40 minutes from the Hotel Zone.",
            "Further south, the area between Playa del Carmen, Akumal and Tulum has some of the most famous cenotes in the world, including large cave systems popular with divers. Inland, near Valladolid and Chichén Itzá, you will find spectacular deep cenotes that are easy to combine with a visit to the ruins.",
          ],
        },
        {
          heading: "How to choose the right cenote for you",
          paragraphs: [
            "Traveling with small children? Pick an open cenote with stairs, shallow areas and life jackets available. Looking for photos? A semi-open cenote with light beams is your best bet. Want adventure? Choose a cenote with a zip line, rappel or a cliff jump. Want calm and quiet? Go early to a cave cenote or visit a private cenote with limited capacity.",
            "Also think about time. If you only have half a day, stay close to Cancún or Puerto Morelos. If you have a full day, combine two or three cenotes with lunch or a stop in a small Maya town.",
          ],
        },
        {
          heading: "Tips before you go",
          paragraphs: [
            "Many cenotes ask you to shower before entering and do not allow regular sunscreen, insect repellent or lotions, because chemicals damage the fragile ecosystem. Bring biodegradable products or simply skip them for the swim.",
            "Pack water shoes, a towel, a change of clothes, cash for entrance fees and a waterproof phone case. Life jackets are often available and sometimes required — use them, the water can be very deep. Arrive early in the morning to enjoy the water with fewer people and the best light.",
          ],
        },
        {
          heading: "Our boutique cenote experience",
          paragraphs: [
            "If you want to see the best of everything in one morning, our boutique cenote tour visits three private cenotes — one with a waterfall, one with caverns and one with a zip line — plus a Maya show. Transportation and a local guide are included, so you just relax and enjoy.",
            "Staying with Margea? Our concierge can add cenotes to your itinerary, recommend the best ones for your group and arrange private transportation from your rental. Book direct and we will help you plan every detail of your trip.",
          ],
        },
      ],
    },
    es: {
      title: "Cenotes en Riviera Maya: Cómo Elegir el Ideal",
      excerpt: "¿Abierto, semiabierto o de caverna? Guía completa para elegir, visitar y disfrutar los mejores cenotes cerca de Cancún.",
      category: "Naturaleza",
      sections: [
        {
          paragraphs: [
            "Si hay una experiencia que hace único un viaje a Cancún y la Riviera Maya, es nadar en un cenote. Los cenotes son pozos naturales de agua dulce cristalina, formados cuando la piedra caliza de la Península de Yucatán se colapsó sobre una enorme red de ríos subterráneos. Hay miles en la región y no hay dos iguales.",
            "Para los antiguos mayas los cenotes eran sagrados: eran su principal fuente de agua dulce y se creía que eran puertas al inframundo, el Xibalbá. Hoy son uno de los nados más inolvidables de México — agua fresca y tranquila, rayos de sol, estalactitas y raíces colgando del techo. Esta guía te ayuda a elegir el cenote ideal y a aprovechar al máximo tu visita.",
          ],
        },
        {
          heading: "Los tres tipos de cenotes",
          paragraphs: [
            "Los cenotes abiertos parecen albercas naturales al aire libre, rodeadas de selva. El agua es más templada, hay mucha luz y suelen ser los más fáciles de acceder, perfectos para familias, niños y quienes van por primera vez.",
            "Los cenotes semiabiertos están cubiertos en parte por un techo de roca. La luz entra por una abertura y crea los famosos rayos de sol que se ven increíbles en fotos, sobre todo cerca del mediodía. Combinan lo mejor de los dos mundos: agua iluminada y formaciones de roca impresionantes.",
            "Los cenotes de caverna están total o casi totalmente bajo tierra. Son más frescos, silenciosos y misteriosos, con estalactitas, estalagmitas e iluminación que deja ver el agua cristalina. Son ideales para quienes buscan algo diferente y para hacer snorkel entre formaciones de roca.",
          ],
        },
        {
          heading: "Dónde encontrar cenotes cerca de Cancún",
          paragraphs: [
            "Desde Cancún, el grupo de cenotes más cercano está en la Ruta de los Cenotes, un camino que sale de Puerto Morelos y se adentra en la selva. Está lleno de cenotes administrados por familias locales, muchos con tirolesas, plataformas y columpios, a unos 30 o 40 minutos de la Zona Hotelera.",
            "Más al sur, la zona entre Playa del Carmen, Akumal y Tulum tiene algunos de los cenotes más famosos del mundo, incluidos grandes sistemas de cavernas populares entre buzos. Tierra adentro, cerca de Valladolid y Chichén Itzá, hay cenotes profundos espectaculares que puedes combinar con la visita a la zona arqueológica.",
          ],
        },
        {
          heading: "Cómo elegir el cenote ideal para ti",
          paragraphs: [
            "¿Viajas con niños pequeños? Elige un cenote abierto con escaleras, áreas poco profundas y chalecos salvavidas. ¿Buscas fotos? Un semiabierto con rayos de luz es tu mejor opción. ¿Quieres aventura? Busca uno con tirolesa, rappel o salto. ¿Prefieres calma? Ve temprano a un cenote de caverna o visita un cenote privado con capacidad limitada.",
            "Piensa también en el tiempo. Si solo tienes medio día, quédate cerca de Cancún o Puerto Morelos. Si tienes el día completo, combina dos o tres cenotes con comida o una parada en algún pueblo maya.",
          ],
        },
        {
          heading: "Tips antes de ir",
          paragraphs: [
            "Muchos cenotes piden ducharse antes de entrar y no permiten bloqueador normal, repelente ni cremas, porque los químicos dañan el ecosistema. Lleva productos biodegradables o mejor no uses nada para nadar.",
            "Lleva zapatos de agua, toalla, ropa para cambiarte, efectivo para las entradas y una funda impermeable para tu celular. Casi siempre hay chalecos salvavidas y a veces son obligatorios — úsalos, el agua puede ser muy profunda. Llega temprano para disfrutar con menos gente y con la mejor luz.",
          ],
        },
        {
          heading: "Nuestra experiencia boutique de cenotes",
          paragraphs: [
            "Si quieres conocer lo mejor en una sola mañana, nuestro tour boutique visita tres cenotes privados — con cascada, con cavernas y con tirolesa — además de un espectáculo maya. Incluye transporte y guía local, así que solo te relajas y disfrutas.",
            "¿Te hospedas con Margea? Nuestro concierge puede agregar cenotes a tu itinerario, recomendarte los mejores para tu grupo y organizar transporte privado desde tu alojamiento. Reserva directo y te ayudamos a planear cada detalle de tu viaje.",
          ],
        },
      ],
    },
  },

  // ───────────────────────── CHICHÉN ITZÁ ─────────────────────────
  {
    slug: "chichen-itza-day-trip-tips",
    image: media("/tour-images/chichen-itza-pyramid.jpg"),
    date: "2026-12-08",
    readMinutes: 7,
    cta: { to: "/tours/chichen-itza", en: "Book the Chichén Itzá tour", es: "Reserva el tour a Chichén Itzá" },
    en: {
      title: "Chichén Itzá Day Trip: What to Know Before You Go",
      excerpt: "Timing, what to wear, what to see and how to combine the pyramid with a cenote and Valladolid on a day trip from Cancún.",
      category: "Culture",
      sections: [
        {
          paragraphs: [
            "Chichén Itzá is one of the New Seven Wonders of the World, a UNESCO World Heritage Site and the most visited archaeological site in Mexico. For anyone traveling to Cancún, it is the classic day trip — and for good reason. Standing in front of the great pyramid is something you will remember for the rest of your life.",
            "The site is in the state of Yucatán, about two and a half to three hours by road from Cancún, so it is a full-day adventure. With a little planning you can avoid the heat and the crowds and turn it into one of the highlights of your vacation.",
          ],
        },
        {
          heading: "A little history",
          paragraphs: [
            "Chichén Itzá was one of the largest and most powerful cities of the Maya world, flourishing for centuries as a political, religious and trading center. Its architecture mixes classic Maya styles with influences from central Mexico, which is why you will see feathered serpents, warriors and the famous Chac Mool sculptures throughout the site.",
            "The name means “at the mouth of the well of the Itzá”, a reference to the Sacred Cenote on the north side of the city, where offerings were made to the rain god Chaac.",
          ],
        },
        {
          heading: "What to see at Chichén Itzá",
          paragraphs: [
            "El Castillo, also called the Temple of Kukulcán, is the star of the site. The pyramid works as a calendar: its four stairways and top platform add up to 365 steps, one for each day of the year. During the spring and autumn equinoxes, the late-afternoon sun creates the shadow of a serpent slithering down the north stairway. Climbing the pyramid is no longer allowed, to protect it.",
            "Don't miss the Great Ball Court, the largest in Mesoamerica, where you can test its amazing acoustics; the Temple of the Warriors with its rows of carved columns; El Caracol, an ancient observatory; and the Sacred Cenote, a short walk through the jungle from the main plaza.",
          ],
        },
        {
          heading: "Best time to visit",
          paragraphs: [
            "Arrive as early as possible. The site gets hot and busy by midday, especially in high season and on Sundays, when Mexican nationals enter free. Early morning gives you softer light for photos, cooler temperatures and fewer people around the pyramid.",
            "In terms of season, the dry months from November to April are the most comfortable. Summer is hotter and more humid, with short afternoon showers, but the site is just as impressive.",
          ],
        },
        {
          heading: "What to wear and bring",
          paragraphs: [
            "There is very little shade inside the site, so wear light clothing, comfortable walking shoes, a hat and sunglasses. Bring sunscreen, plenty of water and some cash in pesos for snacks and souvenirs from local artisans.",
            "If you plan to swim in a cenote afterwards, pack a swimsuit, a towel and a change of clothes. A hired guide at the entrance — or one included in your tour — makes a huge difference: the stories behind each building bring the site to life.",
          ],
        },
        {
          heading: "Make it a full day: cenote and Valladolid",
          paragraphs: [
            "Most travelers combine Chichén Itzá with a swim in one of the deep cenotes nearby and a stop in Valladolid, a charming colonial town with colorful streets, a beautiful main square and great Yucatecan food. It is the perfect way to cool off and slow down after the ruins.",
            "Our Chichén Itzá tour takes care of everything — transportation, timing, guide, cenote and Valladolid — so you can enjoy the day without worrying about the road. Staying with Margea? Our concierge can arrange private transportation so you travel at your own pace and avoid the big-bus rush.",
          ],
        },
      ],
    },
    es: {
      title: "Viaje a Chichén Itzá: Lo que Debes Saber",
      excerpt: "Horarios, qué llevar, qué ver y cómo combinar la pirámide con un cenote y Valladolid en un viaje de un día desde Cancún.",
      category: "Cultura",
      sections: [
        {
          paragraphs: [
            "Chichén Itzá es una de las Nuevas Siete Maravillas del Mundo, Patrimonio de la Humanidad por la UNESCO y la zona arqueológica más visitada de México. Para quien viaja a Cancún, es el paseo de un día por excelencia — y con razón. Estar frente a la gran pirámide es algo que recordarás toda la vida.",
            "La zona está en el estado de Yucatán, a unas dos horas y media o tres horas por carretera desde Cancún, así que es una aventura de día completo. Con un poco de planeación puedes evitar el calor y las multitudes y convertirla en lo mejor de tus vacaciones.",
          ],
        },
        {
          heading: "Un poco de historia",
          paragraphs: [
            "Chichén Itzá fue una de las ciudades más grandes y poderosas del mundo maya, y por siglos fue un centro político, religioso y comercial. Su arquitectura mezcla estilos mayas clásicos con influencias del centro de México; por eso verás serpientes emplumadas, guerreros y las famosas esculturas de Chac Mool por todo el sitio.",
            "Su nombre significa “en la boca del pozo de los itzáes”, en referencia al Cenote Sagrado al norte de la ciudad, donde se hacían ofrendas al dios de la lluvia, Chaac.",
          ],
        },
        {
          heading: "Qué ver en Chichén Itzá",
          paragraphs: [
            "El Castillo, también llamado Templo de Kukulcán, es la estrella del sitio. La pirámide funciona como calendario: sus cuatro escalinatas más la plataforma superior suman 365 escalones, uno por cada día del año. En los equinoccios de primavera y otoño, el sol de la tarde forma la sombra de una serpiente bajando por la escalinata norte. Ya no está permitido subir a la pirámide, para protegerla.",
            "No te pierdas el Gran Juego de Pelota, el más grande de Mesoamérica, donde puedes probar su increíble acústica; el Templo de los Guerreros con sus filas de columnas talladas; El Caracol, un antiguo observatorio; y el Cenote Sagrado, a una corta caminata entre la selva desde la plaza principal.",
          ],
        },
        {
          heading: "La mejor hora para visitar",
          paragraphs: [
            "Llega lo más temprano posible. Al mediodía hace mucho calor y hay más gente, sobre todo en temporada alta y los domingos, cuando los mexicanos entran gratis. En la mañana tienes mejor luz para fotos, temperaturas más frescas y menos gente alrededor de la pirámide.",
            "En cuanto a temporada, los meses secos de noviembre a abril son los más cómodos. En verano hace más calor y humedad, con lluvias cortas por la tarde, pero el sitio es igual de impresionante.",
          ],
        },
        {
          heading: "Qué ponerte y qué llevar",
          paragraphs: [
            "Dentro del sitio casi no hay sombra, así que usa ropa ligera, zapatos cómodos, gorra y lentes de sol. Lleva bloqueador, suficiente agua y algo de efectivo en pesos para snacks y artesanías locales.",
            "Si vas a nadar en un cenote después, lleva traje de baño, toalla y ropa para cambiarte. Un guía en la entrada — o el que incluye tu tour — hace una gran diferencia: las historias detrás de cada edificio le dan vida al lugar.",
          ],
        },
        {
          heading: "Aprovecha el día: cenote y Valladolid",
          paragraphs: [
            "La mayoría de los viajeros combinan Chichén Itzá con un nado en alguno de los cenotes profundos cercanos y una parada en Valladolid, un encantador pueblo colonial con calles de colores, una bonita plaza principal y muy buena comida yucateca. Es la forma perfecta de refrescarte y bajar el ritmo después de las ruinas.",
            "Nuestro tour a Chichén Itzá se encarga de todo — transporte, horarios, guía, cenote y Valladolid — para que disfrutes el día sin preocuparte por la carretera. ¿Te hospedas con Margea? Nuestro concierge puede organizar transporte privado para que viajes a tu ritmo y evites los autobuses llenos.",
          ],
        },
      ],
    },
  },

  // ───────────────────────── PUERTO MORELOS ─────────────────────────
  {
    slug: "puerto-morelos-guide",
    image: "/property-images/distrito-morelos/distrito-morelos-02.jpg",
    date: "2026-12-05",
    readMinutes: 6,
    cta: { to: "/stays/puerto-morelos", en: "Stays in Puerto Morelos", es: "Alojamientos en Puerto Morelos" },
    en: {
      title: "Puerto Morelos Guide: The Quiet Town Near Cancún",
      excerpt: "Reef snorkeling, cenotes, the leaning lighthouse and local food: why Puerto Morelos is the best-kept secret between Cancún and Playa.",
      category: "Destinations",
      sections: [
        {
          paragraphs: [
            "Halfway between Cancún and Playa del Carmen, Puerto Morelos is the place many travelers wish they had discovered sooner. It keeps the relaxed feel of a small fishing village: a walkable town square, colorful fishing boats on the sand, low buildings and calm turquoise water protected by the reef.",
            "It is only about 20 minutes from Cancún International Airport, which makes it one of the easiest places in the Riviera Maya to reach — and one of the most peaceful places to stay.",
          ],
        },
        {
          heading: "Why choose Puerto Morelos",
          paragraphs: [
            "If you want the Caribbean without the crowds, Puerto Morelos is a great choice. There are no giant resorts in town, the beaches are wide and quiet, and the reef just offshore keeps the water calm, which makes it ideal for families with kids.",
            "At the same time, you are close to everything. Cancún's Hotel Zone, Playa del Carmen, the Ruta de los Cenotes and theme parks are all within an easy drive, so you can enjoy calm days at home and still go out for adventures.",
          ],
        },
        {
          heading: "Snorkel the reef right off the coast",
          paragraphs: [
            "Puerto Morelos sits in front of a protected national marine park that is part of the Mesoamerican Reef, the second-largest barrier reef in the world. The reef is very close to shore, so a short boat ride takes you to coral gardens full of colorful fish, rays and, very often, sea turtles.",
            "Snorkel trips leave from the beach next to the town square with certified local guides. Remember to use reef-safe sunscreen and follow the guide's instructions — the park's rules help keep the reef healthy for years to come.",
          ],
        },
        {
          heading: "Things to do in Puerto Morelos",
          paragraphs: [
            "Take a photo with the famous leaning lighthouse, which tilted after a hurricane decades ago and has become the symbol of the town. Walk the beach at sunrise, when the light over the water is spectacular, and visit the main square in the evening for crafts and street food.",
            "Drive inland on the Ruta de los Cenotes to swim, zip line and jump into crystal-clear sinkholes in the jungle. Nature lovers will also enjoy the botanical garden on the edge of town, with trails, native plants and a chance to see local wildlife.",
          ],
        },
        {
          heading: "Where to eat",
          paragraphs: [
            "Puerto Morelos has a great food scene for its size. Try fresh ceviche and fish tacos made with the catch of the day, long lunches at beachfront restaurants and casual spots around the square. In the evening, the town has relaxed bars and restaurants that feel local rather than touristy.",
          ],
        },
        {
          heading: "Where to stay",
          paragraphs: [
            "Most visitors choose between beachfront condos, apartments with rooftop pools and homes a short walk from the square. Staying in a vacation rental gives you more space, a kitchen and the feeling of living like a local.",
            "Margea manages beautiful ocean-view stays in Puerto Morelos. Book direct with us to save on platform fees, and our concierge can arrange your airport transfer, snorkel trip and cenote day before you even arrive.",
          ],
        },
      ],
    },
    es: {
      title: "Guía de Puerto Morelos: El Pueblo Tranquilo Cerca de Cancún",
      excerpt: "Snorkel en el arrecife, cenotes, el faro inclinado y comida local: por qué Puerto Morelos es el secreto mejor guardado entre Cancún y Playa.",
      category: "Destinos",
      sections: [
        {
          paragraphs: [
            "A medio camino entre Cancún y Playa del Carmen, Puerto Morelos es el lugar que muchos viajeros desearían haber descubierto antes. Conserva el ambiente relajado de pueblo pesquero: una plaza para caminar, lanchas de colores en la arena, edificios bajos y un mar turquesa tranquilo protegido por el arrecife.",
            "Está a solo unos 20 minutos del Aeropuerto Internacional de Cancún, lo que lo hace uno de los lugares más fáciles de llegar en la Riviera Maya — y uno de los más tranquilos para hospedarte.",
          ],
        },
        {
          heading: "Por qué elegir Puerto Morelos",
          paragraphs: [
            "Si quieres el Caribe sin multitudes, Puerto Morelos es una gran opción. No hay resorts gigantes en el pueblo, las playas son amplias y tranquilas, y el arrecife frente a la costa mantiene el mar en calma, ideal para familias con niños.",
            "Al mismo tiempo estás cerca de todo. La Zona Hotelera de Cancún, Playa del Carmen, la Ruta de los Cenotes y los parques temáticos están a poca distancia en coche, así que puedes disfrutar días tranquilos y aun así salir de aventura.",
          ],
        },
        {
          heading: "Snorkel en el arrecife frente a la costa",
          paragraphs: [
            "Puerto Morelos está frente a un parque nacional marino protegido que forma parte del Arrecife Mesoamericano, la segunda barrera de coral más grande del mundo. El arrecife está muy cerca de la costa, así que en un recorrido corto en lancha llegas a jardines de coral llenos de peces de colores, rayas y, muy seguido, tortugas.",
            "Los paseos de snorkel salen de la playa junto a la plaza con guías locales certificados. Usa bloqueador biodegradable y sigue las indicaciones del guía — las reglas del parque ayudan a mantener el arrecife sano por muchos años.",
          ],
        },
        {
          heading: "Qué hacer en Puerto Morelos",
          paragraphs: [
            "Tómate una foto con el famoso faro inclinado, que se ladeó tras un huracán hace décadas y se volvió el símbolo del pueblo. Camina por la playa al amanecer, cuando la luz sobre el mar es espectacular, y visita la plaza principal en la noche para artesanías y antojitos.",
            "Maneja tierra adentro por la Ruta de los Cenotes para nadar, lanzarte en tirolesa y saltar a pozos de agua cristalina en la selva. A los amantes de la naturaleza también les encantará el jardín botánico a la orilla del pueblo, con senderos, plantas nativas y la oportunidad de ver fauna local.",
          ],
        },
        {
          heading: "Dónde comer",
          paragraphs: [
            "Para su tamaño, Puerto Morelos tiene una gran oferta gastronómica. Prueba ceviche fresco y tacos de pescado con la pesca del día, comidas largas en restaurantes frente al mar y lugares casuales alrededor de la plaza. En la noche hay bares y restaurantes relajados con ambiente local, no turístico.",
          ],
        },
        {
          heading: "Dónde hospedarte",
          paragraphs: [
            "La mayoría de los visitantes eligen entre condominios frente al mar, departamentos con alberca en el rooftop y casas a pocos pasos de la plaza. Hospedarte en una renta vacacional te da más espacio, cocina y la sensación de vivir como local.",
            "Margea administra hermosos alojamientos con vista al mar en Puerto Morelos. Reserva directo con nosotros para ahorrar en comisiones, y nuestro concierge puede organizar tu traslado del aeropuerto, paseo de snorkel y día de cenotes antes de que llegues.",
          ],
        },
      ],
    },
  },

  // ───────────────────────── AKUMAL ─────────────────────────
  {
    slug: "akumal-sea-turtles",
    image: media("/tour-images/akumal-turtle-cover.jpg"),
    date: "2026-12-02",
    readMinutes: 6,
    cta: { to: "/tours/akumal-sea-turtle", en: "Book the Akumal turtle tour", es: "Reserva el tour de tortugas en Akumal" },
    en: {
      title: "Swimming with Sea Turtles in Akumal: Complete Guide",
      excerpt: "How, when and where to snorkel with sea turtles in Akumal responsibly — plus what else to do in this beautiful Riviera Maya bay.",
      category: "Wildlife",
      sections: [
        {
          paragraphs: [
            "Akumal means “place of the turtles” in Maya, and the name is no exaggeration. Its calm, shallow bay is one of the few places in the world where you can snorkel just a few meters from green sea turtles as they graze on seagrass in their natural habitat.",
            "Located between Playa del Carmen and Tulum, about an hour and a half south of Cancún, Akumal is a small, laid-back beach community that is perfect for nature lovers, families and anyone looking for a quieter side of the Riviera Maya.",
          ],
        },
        {
          heading: "Why the turtles come to Akumal",
          paragraphs: [
            "The bay is protected by the reef, so the water stays calm and clear, and its seagrass beds are an ideal feeding ground for green sea turtles. Many of them live in the bay year-round, which is why sightings are so common. Between spring and autumn, female turtles also come ashore on nearby beaches to lay their eggs.",
          ],
        },
        {
          heading: "How to swim with turtles responsibly",
          paragraphs: [
            "Akumal Bay is a protected area, and snorkeling in the turtle zone requires a certified local guide, a life jacket and staying within the marked areas. These rules exist because the turtles are wild animals and the seagrass is fragile.",
            "Keep at least a few meters of distance, never touch, feed or chase the turtles, don't block their way when they swim up to breathe, and never stand on the seagrass or coral. Use reef-safe sunscreen or, better yet, a rash guard. A responsible visit means the turtles will still be here for the next generation of travelers.",
          ],
        },
        {
          heading: "Best time to see sea turtles",
          paragraphs: [
            "You can see turtles in Akumal all year. Go early in the morning, when the water is calmest, the visibility is best and there are fewer people in the bay. Weekdays are usually quieter than weekends and holidays.",
          ],
        },
        {
          heading: "More things to do in Akumal",
          paragraphs: [
            "Yal-Kú Lagoon, at the north end of Akumal, is a beautiful spot where fresh water from underground rivers meets the sea, creating a natural aquarium full of tropical fish. Half Moon Bay and Jade Bay are lovely for walks, sunset and quiet swims.",
            "Akumal is also close to several stunning cenotes and to the ruins of Tulum and Cobá, so it makes a great base for exploring the southern Riviera Maya.",
          ],
        },
        {
          heading: "Where to stay in Akumal",
          paragraphs: [
            "Staying in Akumal means waking up to the sound of the waves and having the turtles practically at your door. Margea manages beachfront apartments in Akumal Norte with direct beach access, pools and private terraces, plus an oceanfront villa on North Akumal Bay.",
            "Book direct with us for the best price, and our concierge can arrange your turtle tour with a certified guide, airport transportation and day trips to cenotes and Tulum.",
          ],
        },
      ],
    },
    es: {
      title: "Nadar con Tortugas en Akumal: Guía Completa",
      excerpt: "Cómo, cuándo y dónde hacer snorkel con tortugas en Akumal de forma responsable — y qué más hacer en esta hermosa bahía de la Riviera Maya.",
      category: "Vida Silvestre",
      sections: [
        {
          paragraphs: [
            "Akumal significa “lugar de las tortugas” en maya, y el nombre no exagera. Su bahía tranquila y poco profunda es uno de los pocos lugares del mundo donde puedes hacer snorkel a pocos metros de tortugas verdes mientras se alimentan de pastos marinos en su hábitat natural.",
            "Ubicado entre Playa del Carmen y Tulum, a una hora y media al sur de Cancún, Akumal es una pequeña comunidad de playa relajada, perfecta para amantes de la naturaleza, familias y quienes buscan el lado más tranquilo de la Riviera Maya.",
          ],
        },
        {
          heading: "Por qué llegan las tortugas a Akumal",
          paragraphs: [
            "La bahía está protegida por el arrecife, así que el agua se mantiene tranquila y clara, y sus pastos marinos son el lugar ideal para que las tortugas verdes se alimenten. Muchas viven en la bahía todo el año, por eso es tan común verlas. Entre primavera y otoño, las hembras también salen a las playas cercanas a desovar.",
          ],
        },
        {
          heading: "Cómo nadar con tortugas de forma responsable",
          paragraphs: [
            "La bahía de Akumal es un área protegida, y hacer snorkel en la zona de tortugas requiere guía local certificado, chaleco salvavidas y mantenerse dentro de las áreas marcadas. Estas reglas existen porque las tortugas son animales silvestres y los pastos marinos son frágiles.",
            "Mantén al menos unos metros de distancia, nunca las toques, alimentes ni persigas, no les bloquees el paso cuando suben a respirar y nunca te pares sobre los pastos o el coral. Usa bloqueador biodegradable o, mejor aún, una playera de licra. Una visita responsable significa que las tortugas seguirán aquí para la próxima generación de viajeros.",
          ],
        },
        {
          heading: "La mejor hora para ver tortugas",
          paragraphs: [
            "En Akumal puedes ver tortugas todo el año. Ve temprano en la mañana, cuando el agua está más tranquila, la visibilidad es mejor y hay menos gente en la bahía. Entre semana suele haber menos gente que en fines de semana y días festivos.",
          ],
        },
        {
          heading: "Más cosas que hacer en Akumal",
          paragraphs: [
            "La Laguna Yal-Kú, al norte de Akumal, es un lugar precioso donde el agua dulce de ríos subterráneos se une con el mar y forma un acuario natural lleno de peces tropicales. Bahía Media Luna y Bahía Jade son ideales para caminar, ver el atardecer y nadar con calma.",
            "Akumal también está cerca de varios cenotes impresionantes y de las zonas arqueológicas de Tulum y Cobá, así que es una gran base para explorar el sur de la Riviera Maya.",
          ],
        },
        {
          heading: "Dónde hospedarte en Akumal",
          paragraphs: [
            "Hospedarte en Akumal significa despertar con el sonido de las olas y tener a las tortugas prácticamente en tu puerta. Margea administra departamentos frente al mar en Akumal Norte con acceso directo a la playa, alberca y terrazas privadas, además de una villa frente al mar en la bahía norte de Akumal.",
            "Reserva directo con nosotros para obtener el mejor precio, y nuestro concierge puede organizar tu tour de tortugas con guía certificado, transporte desde el aeropuerto y paseos a cenotes y Tulum.",
          ],
        },
      ],
    },
  },

  // ───────────────────────── BOOK DIRECT ─────────────────────────
  {
    slug: "why-book-direct",
    image: stayVilla,
    date: "2026-11-28",
    readMinutes: 6,
    cta: { to: "/stays", en: "Browse our stays", es: "Ver alojamientos" },
    en: {
      title: "Why Booking Your Cancún Rental Direct Saves Money",
      excerpt: "Same property, same team — without the platform fees. How direct booking works for vacation rentals in Cancún and Riviera Maya.",
      category: "Travel Tips",
      sections: [
        {
          paragraphs: [
            "When you search for a vacation rental in Cancún, Tulum or Playa del Carmen, the first place most people look is a big booking platform. Those platforms are great for discovering properties, but part of what you pay goes to service fees that have nothing to do with your stay.",
            "Booking directly with the company that manages the property means the same home, the same cleaning and maintenance team and the same care — often at a better price and with more personal service.",
          ],
        },
        {
          heading: "Where your money goes when you book on a platform",
          paragraphs: [
            "Online travel platforms usually charge the guest a service fee on top of the nightly rate and also take a commission from the host. On a week-long stay in a large villa, those fees can add up to a significant amount — money that could go toward a yacht day, a tour or a great dinner instead.",
            "When you book direct, there is no middleman. The price you see is the price you pay to the people who actually take care of the property.",
          ],
        },
        {
          heading: "Better communication, better service",
          paragraphs: [
            "Booking direct means you talk to the people who know the property best. Have a question about the beds, the parking, early check-in or whether the pool is heated? You get a fast, real answer from the local team instead of a generic message center.",
            "It also makes special requests easier: groceries before you arrive, a crib for the baby, decorations for a birthday or a private chef for one night.",
          ],
        },
        {
          heading: "Everything for your trip in one place",
          paragraphs: [
            "With Margea you don't just book a place to stay. Our concierge team can arrange your airport transfer, tours to cenotes and Chichén Itzá, a private yacht in Cancún, golf tee times, car rentals and more — all with one team that knows your plans.",
          ],
        },
        {
          heading: "Is booking direct safe?",
          paragraphs: [
            "Yes — as long as you book with a real, established company. Look for a professional website, secure payment, clear house rules and a cancellation policy in writing, and a team you can reach by phone or WhatsApp.",
            "At Margea, all payments are processed securely online, you receive instant confirmation, and our policies are published on our website so you know exactly what to expect before you arrive.",
          ],
        },
        {
          heading: "Rewards for returning guests",
          paragraphs: [
            "Already stayed with us through Airbnb, Vrbo or Booking? Join Margea Members to earn rewards on every stay, get access to member-only rates and enjoy perks on tours and experiences. Next time you visit Cancún or the Riviera Maya, book direct and keep the savings for yourself.",
          ],
        },
      ],
    },
    es: {
      title: "Por Qué Reservar Directo en Cancún te Ahorra Dinero",
      excerpt: "La misma propiedad, el mismo equipo — sin comisiones de plataforma. Así funciona la reserva directa de rentas vacacionales en Cancún y Riviera Maya.",
      category: "Tips de Viaje",
      sections: [
        {
          paragraphs: [
            "Cuando buscas una renta vacacional en Cancún, Tulum o Playa del Carmen, lo primero que hace la mayoría es entrar a una plataforma grande. Esas plataformas son buenas para descubrir propiedades, pero parte de lo que pagas se va en comisiones que no tienen nada que ver con tu estancia.",
            "Reservar directo con la empresa que administra la propiedad significa la misma casa, el mismo equipo de limpieza y mantenimiento y la misma atención — muchas veces a mejor precio y con un servicio más personal.",
          ],
        },
        {
          heading: "A dónde se va tu dinero cuando reservas en una plataforma",
          paragraphs: [
            "Las plataformas de viajes normalmente cobran al huésped una tarifa de servicio además del precio por noche, y también le cobran una comisión al anfitrión. En una semana en una villa grande, esas comisiones pueden sumar una cantidad importante — dinero que podrías usar en un día en yate, un tour o una gran cena.",
            "Cuando reservas directo no hay intermediario. El precio que ves es el que pagas a quienes de verdad cuidan la propiedad.",
          ],
        },
        {
          heading: "Mejor comunicación, mejor servicio",
          paragraphs: [
            "Reservar directo significa hablar con quienes mejor conocen la propiedad. ¿Tienes dudas sobre las camas, el estacionamiento, un check-in temprano o si la alberca está climatizada? Recibes una respuesta rápida y real del equipo local en lugar de un centro de mensajes genérico.",
            "También facilita las peticiones especiales: despensa antes de que llegues, una cuna para el bebé, decoración de cumpleaños o un chef privado por una noche.",
          ],
        },
        {
          heading: "Todo tu viaje en un solo lugar",
          paragraphs: [
            "Con Margea no solo reservas dónde hospedarte. Nuestro equipo de concierge puede organizar tu traslado del aeropuerto, tours a cenotes y Chichén Itzá, un yate privado en Cancún, horarios de golf, renta de autos y más — todo con un solo equipo que conoce tus planes.",
          ],
        },
        {
          heading: "¿Es seguro reservar directo?",
          paragraphs: [
            "Sí, siempre que reserves con una empresa real y establecida. Busca un sitio web profesional, pago seguro, reglas de la casa claras, política de cancelación por escrito y un equipo al que puedas contactar por teléfono o WhatsApp.",
            "En Margea todos los pagos se procesan de forma segura en línea, recibes confirmación inmediata y nuestras políticas están publicadas en nuestro sitio para que sepas exactamente qué esperar antes de llegar.",
          ],
        },
        {
          heading: "Recompensas para huéspedes frecuentes",
          paragraphs: [
            "¿Ya te hospedaste con nosotros por Airbnb, Vrbo o Booking? Únete a Margea Members para ganar recompensas en cada estancia, acceder a tarifas exclusivas y disfrutar beneficios en tours y experiencias. La próxima vez que vengas a Cancún o la Riviera Maya, reserva directo y quédate con el ahorro.",
          ],
        },
      ],
    },
  },

  // ───────────────────────── YACHT ─────────────────────────
  {
    slug: "private-yacht-day-cancun",
    image: yachtGroup,
    date: "2026-11-24",
    readMinutes: 6,
    cta: { to: "/yachts", en: "See our yachts", es: "Ver yates" },
    en: {
      title: "Private Yacht Charter in Cancún: How to Plan Your Day",
      excerpt: "Isla Mujeres, snorkel stops and sunset: how to choose the yacht, the route and the hours for the perfect day on the water in Cancún.",
      category: "On the Water",
      sections: [
        {
          paragraphs: [
            "There are few better ways to enjoy Cancún than from the deck of a private yacht. The water between Cancún and Isla Mujeres is famous for its incredible shades of turquoise, and having a boat just for your group means you set the pace: swim, snorkel, dance, eat and relax as long as you like.",
            "A private yacht charter is perfect for birthdays, bachelor and bachelorette parties, family reunions, proposals and corporate groups — or simply for a day away from the crowds.",
          ],
        },
        {
          heading: "Choosing the right yacht",
          paragraphs: [
            "Start with the size of your group. Most yachts are priced for a set number of passengers and have a maximum capacity for safety, so tell us how many people are coming before choosing. Bigger yachts offer more deck space, sun beds, shade and bathrooms — important for longer trips.",
            "Think about the style you want, too: a classic flybridge for great views and space to mingle, or a sleek sport yacht with air-conditioned cabins for a more luxurious experience.",
          ],
        },
        {
          heading: "Popular routes from Cancún",
          paragraphs: [
            "The classic route crosses the bay to Isla Mujeres, with time to anchor and swim in the shallow turquoise water near Playa Norte, one of the most beautiful beaches in the Caribbean.",
            "Longer charters can add snorkeling at a sunken ship or the reef, a cruise around the island to Punta Sur — the southern tip with cliffs and ocean views — and lunch at a restaurant on the island before heading back with the sunset.",
          ],
        },
        {
          heading: "How many hours do you need?",
          paragraphs: [
            "Four hours is enough for a cruise to Isla Mujeres and time to swim at Playa Norte. Six hours lets you add a snorkel stop and a tour around the island. Eight hours is the full experience: Isla Mujeres, Punta Sur, Playa Norte, snorkeling and time for a relaxed lunch — no rushing.",
          ],
        },
        {
          heading: "What's included and what to bring",
          paragraphs: [
            "Our yachts include a professional crew and water, soft drinks and ice, and you are welcome to bring your own food and drinks (no red wine on board). Some yachts include extras like beer, sound systems and snorkel gear.",
            "Bring swimsuits, towels, reef-safe sunscreen, sunglasses, a hat and a waterproof bag for your phone. If you are celebrating, let us know — we can help with decorations, a cake, catering or a photographer.",
          ],
        },
        {
          heading: "Tips for the perfect yacht day",
          paragraphs: [
            "Book early in high season and on holidays, as the best yachts fill up fast. Morning departures usually have the calmest water, while afternoon trips can end with a spectacular sunset. If anyone in your group gets seasick, take medication beforehand and stay on the open deck.",
            "Staying with Margea? Our concierge can arrange your yacht, private transportation to the marina and the rest of your Cancún itinerary in one place. Book direct and we take care of every detail.",
          ],
        },
      ],
    },
    es: {
      title: "Yate Privado en Cancún: Cómo Planear tu Día",
      excerpt: "Isla Mujeres, paradas de snorkel y atardecer: cómo elegir el yate, la ruta y las horas para el día perfecto en el mar en Cancún.",
      category: "En el Mar",
      sections: [
        {
          paragraphs: [
            "Hay pocas formas mejores de disfrutar Cancún que desde la cubierta de un yate privado. El mar entre Cancún e Isla Mujeres es famoso por sus increíbles tonos turquesa, y tener un barco solo para tu grupo significa que tú pones el ritmo: nadar, hacer snorkel, bailar, comer y relajarte el tiempo que quieras.",
            "Un yate privado es perfecto para cumpleaños, despedidas de soltero y soltera, reuniones familiares, propuestas de matrimonio y grupos corporativos — o simplemente para pasar un día lejos de las multitudes.",
          ],
        },
        {
          heading: "Cómo elegir el yate ideal",
          paragraphs: [
            "Empieza por el tamaño de tu grupo. La mayoría de los yates tienen tarifa para cierto número de pasajeros y una capacidad máxima por seguridad, así que dinos cuántas personas van antes de elegir. Los yates más grandes tienen más espacio en cubierta, camastros, sombra y baños — importante en paseos largos.",
            "Piensa también en el estilo: un flybridge clásico con gran vista y espacio para convivir, o un yate deportivo con camarotes con aire acondicionado para una experiencia más lujosa.",
          ],
        },
        {
          heading: "Rutas populares desde Cancún",
          paragraphs: [
            "La ruta clásica cruza la bahía hacia Isla Mujeres, con tiempo para anclar y nadar en las aguas turquesa poco profundas cerca de Playa Norte, una de las playas más bonitas del Caribe.",
            "En charters más largos puedes agregar snorkel en un barco hundido o en el arrecife, un recorrido alrededor de la isla hasta Punta Sur — el extremo sur con acantilados y vistas al mar — y comida en un restaurante de la isla antes de regresar con el atardecer.",
          ],
        },
        {
          heading: "¿Cuántas horas necesitas?",
          paragraphs: [
            "Cuatro horas alcanzan para navegar a Isla Mujeres y nadar en Playa Norte. Seis horas te permiten agregar snorkel y un recorrido por la isla. Ocho horas es la experiencia completa: Isla Mujeres, Punta Sur, Playa Norte, snorkel y tiempo para comer con calma — sin prisas.",
          ],
        },
        {
          heading: "Qué incluye y qué llevar",
          paragraphs: [
            "Nuestros yates incluyen tripulación profesional, agua, refrescos y hielo, y puedes llevar tus propios alimentos y bebidas (sin vino tinto a bordo). Algunos yates incluyen extras como cerveza, sistema de sonido y equipo de snorkel.",
            "Lleva traje de baño, toalla, bloqueador biodegradable, lentes de sol, gorra y una bolsa impermeable para tu celular. Si vas a celebrar algo, avísanos — podemos ayudarte con decoración, pastel, catering o fotógrafo.",
          ],
        },
        {
          heading: "Tips para el día perfecto en yate",
          paragraphs: [
            "Reserva con anticipación en temporada alta y días festivos, porque los mejores yates se llenan rápido. Las salidas en la mañana suelen tener el mar más tranquilo, y los paseos por la tarde pueden terminar con un atardecer espectacular. Si alguien de tu grupo se marea, que tome medicamento antes y se quede en la cubierta al aire libre.",
            "¿Te hospedas con Margea? Nuestro concierge puede organizar tu yate, transporte privado a la marina y el resto de tu itinerario en Cancún en un solo lugar. Reserva directo y nosotros nos encargamos de cada detalle.",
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

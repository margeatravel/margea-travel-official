import { useParams, useNavigate } from "react-router-dom";
import { ShareButton } from "@/components/ShareButton";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/components/LanguageToggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Star, Clock, Users, Calendar, Globe, Bus, ArrowLeft, Check, X, AlertCircle, Backpack, Info } from "lucide-react";
import { useState } from "react";
import tourHorseback from "@/assets/tour-horseback.jpg";
import tourTacos from "@/assets/tour-tacos.jpg";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { TourBookingModule } from "@/components/tours/TourBookingModule";
import { useSetWhatsAppMessage } from "@/contexts/WhatsAppContext";
import { getTourWhatsAppMessage } from "@/lib/whatsapp";
import { getTourPricing } from "@/data/toursPricing";
import { whaleSharkCover, whaleSharkGallery } from "@/data/whaleSharkImages";
import { media, mediaImg } from "@/lib/media";
import { getRatingData } from "@/lib/ratings";

const translations = {
  en: {
    backToTours: "Back to Tours",
    reviews: "reviews",
    duration: "Duration",
    minAge: "Min. Age",
    schedules: "Schedules",
    transport: "Transport",
    roundTrip: "round trip",
    languages: "Languages",
    includes: "Includes:",
    notIncluded: "Not Included:",
    importantInfo: "Important Information",
    whatToBring: "What to Bring",
    tourNotFound: "Tour not found",
    pricingNotAvailable: "Pricing not available for this tour. Please contact support.",
  },
  es: {
    backToTours: "Volver a Tours",
    reviews: "reseñas",
    duration: "Duración",
    minAge: "Edad mínima",
    schedules: "Horarios",
    transport: "Transporte",
    roundTrip: "redondo",
    languages: "Idiomas",
    includes: "Incluye:",
    notIncluded: "No Incluido:",
    importantInfo: "Información Importante",
    whatToBring: "Qué Llevar",
    tourNotFound: "Tour no encontrado",
    pricingNotAvailable: "Precios no disponibles para este tour. Por favor contacte soporte.",
  },
};

const tourContent = {
  en: {
    "extreme-adventuring": {
      title: "Extreme Adventuring",
      subtitle: "ATV, Zipline, Cenote & Mayan Show",
      description: "The Best ATV Excursion in Cancun.",
      duration: "4 hours",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "ATV Ride",
        "Circuit of 5 Ziplines",
        "3 Interactive bridges",
        "Visit to a 100% natural open cenote",
        "Tequila Tasting",
        "Mayan Performance"
      ],
    },
    "extreme-horseback-riding": {
      title: "Extreme Horseback Riding",
      subtitle: "Horseback Circuit, ATV, Zipline, Cenote & Mayan Show",
      description: "Horseback and ATV Circuit, Zipline, Cenote and Mayan Show",
      duration: "4 hours",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "ATV Ride",
        "Horseback Ride",
        "Circuit of 5 Ziplines",
        "3 Interactive bridges",
        "Visit to a 100% natural open cenote",
        "Tequila Tasting",
        "Mayan Performance"
      ],
    },
    "cenote-adventuring": {
      title: "Cenote Adventuring",
      subtitle: "3 Private Cenotes + Mayan Show + Snack",
      description: "Boutique Experience in 3 Private Cenotes with Mayan Show and Snack",
      duration: "4 hours",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "Conservation Fee (Included)",
        "Round-trip transportation from your hotel",
        "3 Cenotes (with Waterfall, Zipline and Cavern)",
        "Lifejacket",
        "Specialized and bilingual guides",
        "Tequila Tasting (in the Cenote)",
        "Regional Show"
      ],
      notIncluded: [
        "Professional Photographs (available for purchase)",
        "Tips or Gratuities",
        "Souvenirs"
      ],
    },
    "snorkeling-adventure": {
      title: "Snorkeling Adventure",
      subtitle: "Snorkeling in the Great Mayan Reef",
      description: "Snorkel the biggest reef in 'The Americas'",
      duration: "4 hours",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "Snorkel in Reef",
        "Snack at a beachside restaurant",
        "Guided tour through Puerto Morelos",
        "Tequila Tasting"
      ],
    },
    "private-snorkeling": {
      title: "Private Snorkeling",
      subtitle: "Private boat ride & Snorkeling in Puerto Morelos",
      description: "Exclusive private boat experience with snorkeling in Puerto Morelos",
      duration: "4 hours",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "Unlimited drinks on the boat",
        "Priority check-in",
        "Private boat reserved for your group",
        "Fresh ceviche served on board",
        "VIP meal: 4 tacos and 2 drinks"
      ],
    },
    "city-taco-tour": {
      title: "Beach Taco Tour",
      subtitle: "Beachside tacos & town tour with tequila tasting",
      description: "Beachside Gastronomic Experience in Puerto Morelos (From Cancun)",
      duration: "4 hours",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "3 Taco Spots",
        "Stroll by Puerto Morelos",
        "Ice Cream",
        "Shopping at 'Mi Pueblito Mall'",
        "Tequila Tasting"
      ],
    },
    "wave-runner": {
      title: "Puerto Maya Wave Runner",
      subtitle: "Adrenaline ride across the Nichupté Lagoon",
      description: "Start your adventure with a warm welcome and safety briefing from expert guides. After receiving instructions and equipment, explore the beautiful Nichupté Lagoon surrounded by mangroves and tropical wildlife. Feel the adrenaline as you speed across open waters on easy-to-handle wave runners in a safe, controlled environment. Finish your experience back at the marina with access to showers, restrooms, artisan shops, and the Mayan Lounge restaurant.",
      duration: "30 min – 1 hour",
      transport: "Not included",
      languages: ["English", "Spanish"],
      includes: [
        "Single or double wave runner",
        "Life jacket",
        "Locker service (ID required)",
      ],
      notIncluded: [
        "Towel",
        "Dock tax: $10 USD",
        "Photo service",
        "Souvenirs, crafts, and additional beverages",
        "Gratuities",
      ],
      importantInfo: [
        "Minimum age to participate: 13 years",
        "Minimum age to drive: 18 years",
        "Maximum weight: 120 kg",
        "Arrive 15 minutes before departure",
        "Minors must be accompanied by an adult",
        "Not recommended for pregnant women, people with heart conditions, severe physical limitations, or under the influence of alcohol/drugs",
      ],
      whatToBring: [
        "Credit card or cash for photos, souvenirs, tips",
        "Cap or sunglasses",
        "Biodegradable sunscreen and insect repellent",
      ],
    },
    "mayan-jungle-tour": {
      title: "Mayan Jungle Tour",
      subtitle: "Speed boat, snorkeling & sacred Mayan ceremony",
      description: "Begin your journey at a sacred Mayan Calendar site, where a guide explains its solar cycles and spiritual meaning while you participate in a ceremonial experience. Walk through the Maya Trail alongside Mayan warriors, cross hanging bridges, and explore replicas of ancient temples. Drive your own speed boat through Nichupté Lagoon's mangroves before snorkeling at Punta Nizuc Reef, part of the world's second-largest coral reef system. Conclude with a traditional regional Mayan meal and refreshing natural beverages.",
      duration: "3 hours",
      transport: "Not included",
      languages: ["English", "Spanish"],
      includes: [
        "Speed boat (2 or 4 passengers)",
        "Snorkeling equipment",
        "Life jacket",
        "Locker service",
      ],
      notIncluded: [
        "Dock & marine park tax: $20 USD",
        "Photo service",
        "Souvenirs and additional beverages",
        "Gratuities",
        "Round transportation",
        "Towel",
      ],
      importantInfo: [
        "Minimum age: 6 years",
        "Maximum weight: 120 kg",
        "Arrive 20 minutes before departure",
        "Minors must be accompanied by an adult",
        "Not recommended for pregnant women, people with heart conditions, severe physical limitations, or under the influence of alcohol/drugs",
        "Capacity: 60 pax per schedule",
      ],
      whatToBring: [
        "Credit card or cash for photos, souvenirs, tips",
        "Cap or sunglasses",
        "Swimsuit",
        "Biodegradable sunscreen and insect repellent",
      ],
    },
    "coco-bongo-cancun": {
      title: "Coco Bongo Cancún",
      subtitle: "Show & Disco in the Hotel Zone (Blvd. Kukulcán Km 9.5)",
      description: "The most famous night out in Cancún: a non-stop mix of live show, acrobats, music tributes, confetti and party in Coco Bongo's Hotel Zone venue. Choose your ticket type, from a Drink Pack to Front Row seats right by the stage. Prices change by day of the week; the price for your date appears when you pick it.",
      duration: "About 3 hours + party",
      transport: "not included",
      languages: ["English", "Spanish"],
      includes: [
        "Access from 8:30 pm; main show at 9:30 pm (may vary by season)",
        "Drink Pack: general access, show, 5 national drinks",
        "Regular: general access, show, unlimited national drinks 8:30 pm–2:15 am, 1 snack",
        "Premium: general access, show, unlimited premium drinks 8:30 pm–2:15 am, 1 snack",
        "Gold Member: preferential access, show, unlimited premium drinks, 1 snack, reserved seat in the Gold Member area (2nd and 3rd levels)",
        "Gold Member and Front Row include a pre-show at Bongo Bar (7:30–8:30 pm)",
        "Royal Service: premium seating and service (details confirmed by your Margea concierge)",
        "Front Row: preferential access, show, unlimited premium drinks, personalized service, 1 snack, reserved first-row seat with unobstructed view",
      ],
      notIncluded: [
        "Transportation",
        "Gratuities",
      ],
      importantInfo: [
        "18+ only; official photo ID is required at the door",
        "Dress code: tropical chic (avoid wet clothing and beach sandals)",
        "Prices vary by day of the week",
        "Drink Pack is sold Monday to Wednesday; Royal Service Sunday to Wednesday; Regular is not sold on Saturdays",
        "Your Margea concierge confirms availability with Coco Bongo after booking",
      ],
    },
    "coco-bongo-playa-del-carmen": {
      title: "Coco Bongo Playa del Carmen",
      subtitle: "Show & Disco on Calle 12, Playa del Carmen",
      description: "Coco Bongo's Playa del Carmen venue brings the same high-energy mix of live show, acrobats, music tributes and party to the heart of Playa. Pick your ticket type, from Drink Pack (Ladies Night on Wednesdays) to Front Row seats right by the stage.",
      duration: "About 3 hours + party",
      transport: "not included",
      languages: ["English", "Spanish"],
      includes: [
        "Access from 8:30 pm; main show at 10:00 pm (may vary by season)",
        "Drink Pack: general access, show, 5 national drinks",
        "Ladies Night (Wednesdays, women only): general access, shows, unlimited national drinks, 1 snack",
        "Regular: general access, show, unlimited national drinks 9:00 pm–2:30 am, 1 snack",
        "Premium: general access, show, unlimited premium drinks 9:00 pm–2:30 am, 1 snack",
        "Gold Member: preferential access, show, unlimited premium drinks, 1 snack, reserved seat in the Gold Member area (2nd and 3rd levels)",
        "Royal Service: premium seating and service (details confirmed by your Margea concierge)",
        "Front Row: preferential access, show, unlimited premium drinks, personalized service, 1 snack, reserved first-row seat with unobstructed view",
      ],
      notIncluded: [
        "Transportation",
        "Gratuities",
      ],
      importantInfo: [
        "Closed on Mondays; no parking at the venue",
        "18+ only; official photo ID is required at the door",
        "Dress code: tropical chic (avoid wet clothing and beach sandals)",
        "Drink Pack is sold Tuesdays and Sundays; Wednesday is Ladies Night ($80)",
        "Your Margea concierge confirms availability with Coco Bongo after booking",
      ],
    },
    "isla-mujeres": {
      title: "Isla Mujeres Catamaran, Snorkeling & Beach Club",
      subtitle: "Full day at sea with open bar and buffet lunch",
      description: "Sail from Cancún to Isla Mujeres on a shared catamaran. You'll snorkel a reef in Bahía Mujeres, stop at Playa Norte, explore the island's downtown at your own pace and finish with a buffet lunch and open bar at a beach club.",
      duration: "7.5 hours (approx.)",
      transport: "Included with Premium only",
      languages: ["English", "Spanish"],
      includes: [
        "Shared catamaran to Isla Mujeres",
        "Guided reef snorkeling (about 30 minutes) with equipment",
        "Open bar on board",
        "Stop at Playa Norte",
        "Free time in downtown Isla Mujeres",
        "Buffet lunch and open bar at the beach club",
        "Premium only: round-trip transportation and dock fee",
      ],
      notIncluded: [
        "Standard: dock and marine park fee, about $20–24 USD per person, paid in cash at check-in",
        "Standard: hotel transportation",
        "Photos and souvenirs",
        "Gratuities",
      ],
      importantInfo: [
        "We confirm your exact check-in time and meeting point after you book",
        "Children must be 8 or older to snorkel",
        "Alcohol for guests 18+ only; please drink in moderation before snorkeling",
        "Not recommended for pregnant women or people with heart conditions, back problems or recent surgery",
        "Not wheelchair accessible",
        "Subject to weather conditions; if the trip is canceled, we'll help you reschedule",
      ],
      whatToBring: [
        "Swimsuit, towel and a change of clothes",
        "Biodegradable sunscreen and sunglasses",
        "Comfortable shoes",
        "Cash for fees, souvenirs and tips",
      ],
    },
    "holbox-plus-cenote": {
      title: "Holbox Plus with Cenote Yalahau",
      subtitle: "Boat day to Holbox, Isla Pasión and Punta Mosquito",
      description: "Leave the mainland behind for a full day around Holbox. A boat takes you to Isla Pasión, Punta Mosquito and the freshwater Cenote Yalahau, with lunch and about two hours to wander the island on your own.",
      duration: "12 hours (approx.)",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: ["Round-trip transportation from your hotel", "Bilingual guide", "Boat from Chiquilá with life jackets", "Cenote Yalahau entrance", "Isla Pasión and Punta Mosquito stops", "Box lunch, plus a fish or chicken lunch with drinks", "About 2 hours of free time in Holbox"],
      notIncluded: ["Personal expenses"],
      importantInfo: ["We confirm your pickup time and meeting point after you book", "Subject to weather conditions; if the trip is canceled, we'll help you reschedule"],
      whatToBring: ["Swimsuit and towel", "Comfortable clothes and shoes", "Biodegradable sunscreen and sunglasses", "Cash for personal expenses"],
    },
    "holbox-essentials": {
      title: "Holbox Essentials Day Trip",
      subtitle: "Ferry and free time on the island",
      description: "An easy way to see Holbox in one day: we take you to the ferry, a bilingual guide gets you oriented, and the rest of the time is yours for the beach, street art and local food.",
      duration: "12 hours (approx.)",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: ["Round-trip transportation from your hotel", "Round-trip ferry to Holbox", "Bilingual guide", "Free time on the island"],
      notIncluded: ["Environmental tax (about $6 USD per person)", "Bike or golf cart rental", "Personal expenses"],
      importantInfo: ["We confirm your pickup time and meeting point after you book", "Subject to weather conditions; if the trip is canceled, we'll help you reschedule"],
      whatToBring: ["Swimsuit and towel", "Comfortable clothes and shoes", "Biodegradable sunscreen and sunglasses", "Cash for personal expenses"],
    },
    "tulum-casa-tortuga": {
      title: "Tulum Ruins & Casa Tortuga Cenotes",
      subtitle: "Archaeology, four cenotes and lunch",
      description: "Explore the Tulum archaeological zone at your own pace, then cool off at Casa Tortuga, where a guide leads you through two open and two cave cenotes. The day ends with lunch and a short stop in Playa del Carmen.",
      duration: "8 hours (approx.)",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: ["Round-trip air-conditioned transportation", "Tulum archaeological zone entry with 2 hours of free time", "Casa Tortuga entry and guided cenote tour (about 1.5 hours)", "Lunch with drinks", "Lockers", "About 1 hour on 5th Avenue, Playa del Carmen"],
      notIncluded: ["Entrance tax: $305 MXN (foreign visitors) or $205 MXN (Mexican nationals)", "Life jacket rental", "Guide at the archaeological zone"],
      importantInfo: ["We confirm your pickup time and meeting point after you book", "Not wheelchair or stroller accessible", "Not recommended for pregnant travelers", "Infant seats are not available", "Subject to weather conditions; if the trip is canceled, we'll help you reschedule"],
      whatToBring: ["Swimsuit and towel", "Comfortable clothes and shoes", "Biodegradable sunscreen and sunglasses", "Cash for personal expenses"],
    },
    "kaan-luum-cenotes": {
      title: "Kaan Luum Lagoon & Cenotes",
      subtitle: "Lagoon swim, two cenotes and a shaman ceremony",
      description: "Swim in Kaan Luum lagoon near Tulum, join a purification ceremony led by a local shaman, and visit two very different cenotes: Mariposa and the cavern-style Chen Ha.",
      duration: "10 hours (approx.)",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: ["Round-trip transportation", "Cenote admission", "Life jackets at the cenotes", "Buffet lunch", "Bottle of water"],
      notIncluded: ["National park fee: $350 MXN per person (coverage to be confirmed)", "Personal expenses"],
      importantInfo: ["We confirm your pickup time and meeting point after you book", "About 2 hours of travel each way", "Not wheelchair or stroller accessible", "Not recommended for people with back problems", "Infant seats are not available"],
      whatToBring: ["Swimsuit and towel", "Comfortable clothes and shoes", "Biodegradable sunscreen and sunglasses", "Cash for personal expenses"],
    },
    "cirque-du-soleil-joya": {
      title: "Cirque du Soleil JOYÀ – Show Only",
      subtitle: "An evening at the JOYÀ theater in Riviera Maya",
      description: "See JOYÀ, the resident Cirque du Soleil production at Vidanta Riviera Maya. This ticket covers the show only, with a reserved seat.",
      duration: "80-minute show",
      transport: "Not included",
      languages: ["English", "Spanish"],
      includes: ["Admission to the JOYÀ theater", "Reserved seat", "Waiter service at your seat"],
      notIncluded: ["Transportation", "Dinner (upgrade available at the venue)"],
      importantInfo: ["We confirm the show time after you book", "Bring ID or passport for check-in", "No swimwear, sportswear or sleeveless shirts", "No large bags, cameras or recording", "Loud music and flashing lights; not recommended for children under 3", "The show starts on time and has no intermission"],
      whatToBring: ["Photo ID or passport", "Booking voucher", "Card or cash for extras"],
    },
    "whale-shark-snorkeling": {
      title: "Whale Shark Snorkeling Adventure",
      subtitle: "Swim alongside the gentle giants of the Caribbean",
      description: "Sail out into the open Caribbean to meet the largest fish in the ocean. After a safety and conservation briefing, you'll snorkel in small, guided groups beside whale sharks in their natural habitat, accompanied by certified guides. The tour includes a stop for snorkeling and a fresh ceviche lunch on board before heading back to shore. A once-in-a-lifetime, strictly seasonal experience available from May through September.",
      duration: "7-8 hours",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "Round-trip transportation",
        "Certified bilingual guide",
        "Snorkel equipment and life jacket",
        "Whale shark swim in small groups",
        "Additional snorkeling stop",
        "Fresh ceviche, snacks and drinks on board",
        "Marine park bracelet",
      ],
      notIncluded: [
        "Photo and video service",
        "Gratuities",
        "Souvenirs and additional beverages",
      ],
      importantInfo: [
        "Seasonal tour: available May through September only",
        "Minimum age: 5 years",
        "Guests must be able to swim",
        "Departure is early morning; please arrive on time",
        "Only biodegradable sunscreen is permitted",
        "Not recommended for pregnant women or guests prone to seasickness",
        "Subject to weather and maritime authority conditions",
      ],
      whatToBring: [
        "Swimsuit and towel",
        "Biodegradable sunscreen",
        "Cap and sunglasses",
        "Change of clothes",
        "Cash or card for photos, souvenirs and tips",
      ],
    },
    "extreme-snorkeling-package": {
      title: "Extreme Adventuring + Snorkeling Adventure Package",
      subtitle: "Extreme Adventuring Package",
      description: "The ultimate combo: ATV jungle adventure meets Caribbean snorkeling",
      duration: "8 hours",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "ATV jungle adventure",
        "Caribbean snorkeling",
        "Cenote visit",
        "Zipline circuit",
        "Beachside snack",
        "Tequila Tasting",
        "Mayan Performance"
      ],
      familyNote: {
        title: "Traveling with kids?",
        items: [
          {
            label: "Park",
            text: "Children must be at least 4 years old and accompanied by an adult who has also purchased a park ticket.",
          },
          {
            label: "Snorkeling",
            text: "Children can participate from 8 years old, with an adult accompanying them at all times.",
          },
          {
            label: "ATV",
            text: "Children can ride the quads as passengers only.",
          },
        ],
        footer: "Questions? Feel free to contact us, we're happy to help!",
      },
    },
    "full-experience-two-days": {
      title: "Full Experience Adventure Two Days ATV Package",
      subtitle: "Extreme Adventuring Package",
      description: "Two days of pure adventure: explore cenotes, jungle trails, and ancient Maya sites",
      duration: "2 days",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "2 full days of adventure",
        "ATV ride through Maya jungle",
        "Visit to multiple cenotes",
        "Zipline circuits",
        "Interactive bridges",
        "Regional snacks",
        "Tequila Tasting",
        "Mayan Performance"
      ],
    },
    "snorkeling-cenote-package": {
      title: "Snorkeling Adventure with Cenote Adventure Package",
      subtitle: "Extreme Adventuring Package",
      description: "Discover the best of both worlds: snorkel in the Caribbean and swim in magical cenotes",
      duration: "6 hours",
      transport: "round trip",
      languages: ["English", "Spanish"],
      includes: [
        "Great Maya Reef snorkel",
        "3 private cenotes",
        "Time in Puerto Morelos",
        "Beachside snack",
        "Tequila Tasting"
      ],
    },
  },
  es: {
    "extreme-adventuring": {
      title: "Extreme Adventuring",
      subtitle: "Cuatrimoto, Tirolesa, Cenote y Show Maya",
      description: "La Mejor Excursión en Cuatrimoto en Cancún.",
      duration: "4 horas",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "Paseo en ATV",
        "Circuito de 5 tirolesas",
        "3 Puentes interactivos",
        "Visita a un cenote abierto 100% natural",
        "Degustación de tequila",
        "Espectáculo maya"
      ],
    },
    "extreme-horseback-riding": {
      title: "Extreme Horseback Riding",
      subtitle: "Circuito a Caballo, Cuatrimoto, Tirolesa, Cenote y Show Maya",
      description: "Circuito a Caballo y en Cuatrimoto, Tirolesa, Cenote y Show Maya",
      duration: "4 horas",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "Paseo en Cuatrimoto",
        "Paseo a Caballo",
        "Circuito de 5 Tirolesas",
        "3 Puentes Interactivos",
        "Visita a un cenote abierto 100% natural",
        "Degustación de Tequila",
        "Espectáculo Maya"
      ],
    },
    "cenote-adventuring": {
      title: "Cenote Adventuring",
      subtitle: "3 Cenotes Privados + Show Maya + Snack",
      description: "Experiencia Boutique en 3 Cenotes Privados con Show Maya y Snack",
      duration: "4 horas",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "Cuota de Conservación (Incluida)",
        "Transportación redonda desde tu hotel",
        "3 Cenotes (con Cascada, Tirolesa y Caverna)",
        "Chaleco salvavidas",
        "Guías especializados y bilingües",
        "Degustación de Tequila (en el Cenote)",
        "Show Regional"
      ],
      notIncluded: [
        "Fotografías profesionales (disponibles para compra)",
        "Propinas",
        "Souvenirs"
      ],
    },
    "snorkeling-adventure": {
      title: "Snorkeling Adventure",
      subtitle: "Snorkel en el Gran Arrecife Maya",
      description: "Snorkel en el arrecife más grande de 'Las Américas'",
      duration: "4 horas",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "Snorkel en el Arrecife",
        "Snack en un Restaurante Frente a la Playa",
        "Tour guiado por Puerto Morelos",
        "Degustación de Tequila"
      ],
    },
    "private-snorkeling": {
      title: "Private Snorkeling",
      subtitle: "Paseo privado en bote y Snorkel en Puerto Morelos",
      description: "Experiencia exclusiva en bote privado con snorkel en Puerto Morelos",
      duration: "4 horas",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "Bebidas ilimitadas en el bote",
        "Check-in prioritario",
        "Bote privado reservado para tu grupo",
        "Ceviche fresco servido a bordo",
        "Comida VIP: 4 tacos y 2 bebidas"
      ],
    },
    "city-taco-tour": {
      title: "Beach Taco Tour",
      subtitle: "Tacos junto a la playa y tour con degustación de tequila",
      description: "Experiencia Gastronómica junto a la Playa en Puerto Morelos (Desde Cancún)",
      duration: "4 horas",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "3 lugares de tacos",
        "Paseo por Puerto Morelos",
        "Helado",
        "Compras en 'Mi Pueblito Mall'",
        "Degustación de Tequila"
      ],
    },
    "wave-runner": {
      title: "Puerto Maya Wave Runner",
      subtitle: "Adrenalina sobre la Laguna Nichupté",
      description: "Comienza tu aventura con una bienvenida y briefing de seguridad de guías expertos. Después de recibir instrucciones y equipo, explora la hermosa Laguna Nichupté rodeada de manglares y vida silvestre tropical. Siente la adrenalina mientras recorres aguas abiertas en motos acuáticas fáciles de manejar en un entorno seguro y controlado. Termina tu experiencia en la marina con acceso a duchas, baños, tiendas artesanales y el restaurante Mayan Lounge.",
      duration: "30 min – 1 hora",
      transport: "No incluido",
      languages: ["inglés", "español"],
      includes: [
        "Moto acuática individual o doble",
        "Chaleco salvavidas",
        "Servicio de casilleros (se requiere ID)",
      ],
      notIncluded: [
        "Toalla",
        "Impuesto de muelle: $10 USD",
        "Servicio de fotos",
        "Souvenirs, artesanías y bebidas adicionales",
        "Propinas",
      ],
      importantInfo: [
        "Edad mínima para participar: 13 años",
        "Edad mínima para conducir: 18 años",
        "Peso máximo: 120 kg",
        "Llegar 15 minutos antes de la salida",
        "Menores deben ir acompañados de un adulto",
        "No recomendado para mujeres embarazadas, personas con problemas cardíacos, limitaciones físicas severas o bajo influencia de alcohol/drogas",
      ],
      whatToBring: [
        "Tarjeta de crédito o efectivo para fotos, souvenirs, propinas",
        "Gorra o lentes de sol",
        "Protector solar biodegradable y repelente de insectos",
      ],
    },
    "mayan-jungle-tour": {
      title: "Mayan Jungle Tour",
      subtitle: "Lancha rápida, snorkel y ceremonia maya sagrada",
      description: "Comienza tu viaje en un sitio sagrado del Calendario Maya, donde un guía explica sus ciclos solares y significado espiritual mientras participas en una experiencia ceremonial. Camina por el Sendero Maya junto a guerreros mayas, cruza puentes colgantes y explora réplicas de templos antiguos. Conduce tu propia lancha rápida por los manglares de la Laguna Nichupté antes de hacer snorkel en el Arrecife Punta Nizuc, parte del segundo sistema de arrecifes de coral más grande del mundo. Concluye con una comida tradicional maya regional y bebidas naturales refrescantes.",
      duration: "3 horas",
      transport: "No incluido",
      languages: ["inglés", "español"],
      includes: [
        "Lancha rápida (2 o 4 pasajeros)",
        "Equipo de snorkel",
        "Chaleco salvavidas",
        "Servicio de casilleros",
      ],
      notIncluded: [
        "Impuesto de muelle y parque marino: $20 USD",
        "Servicio de fotos",
        "Souvenirs y bebidas adicionales",
        "Propinas",
        "Transporte redondo",
        "Toalla",
      ],
      importantInfo: [
        "Edad mínima: 6 años",
        "Peso máximo: 120 kg",
        "Llegar 20 minutos antes de la salida",
        "Menores deben ir acompañados de un adulto",
        "No recomendado para mujeres embarazadas, personas con problemas cardíacos, limitaciones físicas severas o bajo influencia de alcohol/drogas",
        "Capacidad: 60 personas por horario",
      ],
      whatToBring: [
        "Tarjeta de crédito o efectivo para fotos, souvenirs, propinas",
        "Gorra o lentes de sol",
        "Traje de baño",
        "Protector solar biodegradable y repelente de insectos",
      ],
    },
    "coco-bongo-cancun": {
      title: "Coco Bongo Cancún",
      subtitle: "Show y Disco en la Zona Hotelera",
      description: "La noche más famosa de Cancún: una mezcla sin pausa de show en vivo, acróbatas, tributos musicales, confeti y fiesta en Coco Bongo Zona Hotelera. Elige tu tipo de boleto, desde Drink Pack hasta Front Row junto al escenario. El precio cambia según el día de la semana; al elegir tu fecha verás el precio exacto.",
      duration: "Unas 3 horas + fiesta",
      transport: "no incluido",
      languages: ["Inglés", "Español"],
      includes: [
        "Acceso desde las 8:30 pm; show estelar a las 9:30 pm (puede variar por temporada)",
        "Drink Pack: acceso general, show, 5 bebidas nacionales",
        "Regular: acceso general, show, barra libre nacional de 8:30 pm–2:15 am, 1 snack",
        "Premium: acceso general, show, barra libre premium de 8:30 pm–2:15 am, 1 snack",
        "Gold Member: acceso preferencial, show, barra libre premium, 1 snack, asiento reservado en zona Gold Member (2º y 3er nivel)",
        "Gold Member y Front Row incluyen pre-show en Bongo Bar (7:30–8:30 pm)",
        "Royal Service: asientos y servicio preferente (detalles los confirma tu concierge de Margea)",
        "Front Row: acceso preferencial, show, barra libre premium, servicio personalizado, 1 snack, asiento reservado en primera fila con vista sin obstrucciones",
      ],
      notIncluded: [
        "Transporte",
        "Propinas",
      ],
      importantInfo: [
        "Solo mayores de 18 años; se pide identificación oficial en la entrada",
        "Vestimenta: tropical chic (evita ropa mojada y sandalias de playa)",
        "El precio varía según el día de la semana",
        "Drink Pack se vende de lunes a miércoles; Royal Service de domingo a miércoles; Regular no se vende los sábados",
        "Tu concierge de Margea confirma la disponibilidad con Coco Bongo después de reservar",
      ],
    },
    "coco-bongo-playa-del-carmen": {
      title: "Coco Bongo Playa del Carmen",
      subtitle: "Show y Disco en la Calle 12, Playa del Carmen",
      description: "Coco Bongo Playa del Carmen trae la misma mezcla de show en vivo, acróbatas, tributos musicales y fiesta al corazón de Playa. Elige tu tipo de boleto, desde Drink Pack (Ladies Night los miércoles) hasta Front Row junto al escenario.",
      duration: "Unas 3 horas + fiesta",
      transport: "no incluido",
      languages: ["Inglés", "Español"],
      includes: [
        "Acceso desde las 8:30 pm; show estelar a las 10:00 pm (puede variar por temporada)",
        "Drink Pack: acceso general, show, 5 bebidas nacionales",
        "Ladies Night (miércoles, solo mujeres): acceso general, shows, barra libre nacional, 1 snack",
        "Regular: acceso general, show, barra libre nacional de 9:00 pm–2:30 am, 1 snack",
        "Premium: acceso general, show, barra libre premium de 9:00 pm–2:30 am, 1 snack",
        "Gold Member: acceso preferencial, show, barra libre premium, 1 snack, asiento reservado en zona Gold Member (2º y 3er nivel)",
        "Royal Service: asientos y servicio preferente (detalles los confirma tu concierge de Margea)",
        "Front Row: acceso preferencial, show, barra libre premium, servicio personalizado, 1 snack, asiento reservado en primera fila con vista sin obstrucciones",
      ],
      notIncluded: [
        "Transporte",
        "Propinas",
      ],
      importantInfo: [
        "Cerrado los lunes; el lugar no tiene estacionamiento",
        "Solo mayores de 18 años; se pide identificación oficial en la entrada",
        "Vestimenta: tropical chic (evita ropa mojada y sandalias de playa)",
        "Drink Pack se vende martes y domingo; el miércoles es Ladies Night ($80)",
        "Tu concierge de Margea confirma la disponibilidad con Coco Bongo después de reservar",
      ],
    },
    "isla-mujeres": {
      title: "Isla Mujeres: catamarán, snorkel y club de playa",
      subtitle: "Día completo en el mar con barra libre y buffet",
      description: "Navega de Cancún a Isla Mujeres en un catamarán compartido. Harás snorkel en un arrecife de Bahía Mujeres, una parada en Playa Norte, recorrerás el centro de la isla a tu ritmo y terminarás con comida buffet y barra libre en un club de playa.",
      duration: "7.5 horas (aprox.)",
      transport: "Incluido solo en Premium",
      languages: ["inglés", "español"],
      includes: [
        "Catamarán compartido a Isla Mujeres",
        "Snorkel guiado en arrecife (unos 30 minutos) con equipo",
        "Barra libre a bordo",
        "Parada en Playa Norte",
        "Tiempo libre en el centro de Isla Mujeres",
        "Comida buffet y barra libre en el club de playa",
        "Solo Premium: transporte redondo y cuota de muelle",
      ],
      notIncluded: [
        "Standard: cuota de muelle y parque marino, unos $20–24 USD por persona, en efectivo al registrarte",
        "Standard: transporte desde tu hotel",
        "Fotos y souvenirs",
        "Propinas",
      ],
      importantInfo: [
        "Te confirmamos la hora exacta de registro y el punto de encuentro después de reservar",
        "Edad mínima para hacer snorkel: 8 años",
        "Alcohol solo para mayores de 18; bebe con moderación antes del snorkel",
        "No recomendado para embarazadas ni personas con problemas cardíacos, de espalda o cirugías recientes",
        "No es accesible para silla de ruedas",
        "Sujeto al clima; si se cancela la salida, te ayudamos a reprogramar",
      ],
      whatToBring: [
        "Traje de baño, toalla y cambio de ropa",
        "Bloqueador biodegradable y lentes de sol",
        "Zapatos cómodos",
        "Efectivo para cuotas, souvenirs y propinas",
      ],
    },
    "holbox-plus-cenote": {
      title: "Holbox Plus con cenote Yalahau",
      subtitle: "Día en lancha por Holbox, Isla Pasión y Punta Mosquito",
      description: "Deja tierra firme por un día completo en los alrededores de Holbox. En lancha visitas Isla Pasión, Punta Mosquito y el cenote Yalahau, de agua dulce, con comida y unas dos horas para recorrer la isla por tu cuenta.",
      duration: "12 horas (aprox.)",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: ["Transporte redondo desde tu hotel", "Guía bilingüe", "Lancha desde Chiquilá con chaleco salvavidas", "Entrada al cenote Yalahau", "Paradas en Isla Pasión y Punta Mosquito", "Box lunch y comida de pescado o pollo con bebidas", "Unas 2 horas libres en Holbox"],
      notIncluded: ["Gastos personales"],
      importantInfo: ["Te confirmamos la hora y el punto de recogida después de reservar", "Sujeto al clima; si se cancela la salida, te ayudamos a reprogramar"],
      whatToBring: ["Traje de baño y toalla", "Ropa y zapatos cómodos", "Bloqueador biodegradable y lentes de sol", "Efectivo para gastos personales"],
    },
    "holbox-essentials": {
      title: "Holbox Essentials: excursión de un día",
      subtitle: "Ferry y tiempo libre en la isla",
      description: "Una forma sencilla de conocer Holbox en un día: te llevamos al ferry, un guía bilingüe te orienta al llegar y el resto del tiempo es tuyo para la playa, el arte urbano y la comida local.",
      duration: "12 horas (aprox.)",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: ["Transporte redondo desde tu hotel", "Ferry redondo a Holbox", "Guía bilingüe", "Tiempo libre en la isla"],
      notIncluded: ["Impuesto ambiental (unos $6 USD por persona)", "Renta de bicicleta o carrito de golf", "Gastos personales"],
      importantInfo: ["Te confirmamos la hora y el punto de recogida después de reservar", "Sujeto al clima; si se cancela la salida, te ayudamos a reprogramar"],
      whatToBring: ["Traje de baño y toalla", "Ropa y zapatos cómodos", "Bloqueador biodegradable y lentes de sol", "Efectivo para gastos personales"],
    },
    "tulum-casa-tortuga": {
      title: "Ruinas de Tulum y cenotes Casa Tortuga",
      subtitle: "Arqueología, cuatro cenotes y comida",
      description: "Recorre la zona arqueológica de Tulum a tu ritmo y refréscate en Casa Tortuga, donde un guía te lleva por dos cenotes abiertos y dos de caverna. El día termina con comida y una parada corta en Playa del Carmen.",
      duration: "8 horas (aprox.)",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: ["Transporte redondo con aire acondicionado", "Entrada a la zona arqueológica de Tulum con 2 horas libres", "Entrada a Casa Tortuga y recorrido guiado (1.5 horas aprox.)", "Comida con bebidas", "Casilleros", "Cerca de 1 hora en la Quinta Avenida, Playa del Carmen"],
      notIncluded: ["Impuesto de entrada: $305 MXN (extranjeros) o $205 MXN (nacionales)", "Renta de chaleco salvavidas", "Guía en la zona arqueológica"],
      importantInfo: ["Te confirmamos la hora y el punto de recogida después de reservar", "No es accesible para silla de ruedas ni carriola", "No recomendado para embarazadas", "No hay asientos para bebé", "Sujeto al clima; si se cancela la salida, te ayudamos a reprogramar"],
      whatToBring: ["Traje de baño y toalla", "Ropa y zapatos cómodos", "Bloqueador biodegradable y lentes de sol", "Efectivo para gastos personales"],
    },
    "kaan-luum-cenotes": {
      title: "Laguna Kaan Luum y cenotes",
      subtitle: "Laguna, dos cenotes y ceremonia con chamán",
      description: "Nada en la laguna Kaan Luum, cerca de Tulum, participa en una ceremonia de purificación con un chamán local y conoce dos cenotes muy distintos: Mariposa y Chen Ha, de tipo caverna.",
      duration: "10 horas (aprox.)",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: ["Transporte redondo", "Entrada a los cenotes", "Chalecos salvavidas en los cenotes", "Comida buffet", "Botella de agua"],
      notIncluded: ["Cuota de parque nacional: $350 MXN por persona (por confirmar si va incluida)", "Gastos personales"],
      importantInfo: ["Te confirmamos la hora y el punto de recogida después de reservar", "Unas 2 horas de traslado por trayecto", "No es accesible para silla de ruedas ni carriola", "No recomendado para personas con problemas de espalda", "No hay asientos para bebé"],
      whatToBring: ["Traje de baño y toalla", "Ropa y zapatos cómodos", "Bloqueador biodegradable y lentes de sol", "Efectivo para gastos personales"],
    },
    "cirque-du-soleil-joya": {
      title: "Cirque du Soleil JOYÀ – Solo show",
      subtitle: "Una noche en el teatro JOYÀ, Riviera Maya",
      description: "Disfruta JOYÀ, la producción residente de Cirque du Soleil en Vidanta Riviera Maya. Este boleto cubre solo el show, con asiento reservado.",
      duration: "Show de 80 minutos",
      transport: "No incluido",
      languages: ["inglés", "español"],
      includes: ["Acceso al teatro JOYÀ", "Asiento reservado", "Servicio de mesero en tu lugar"],
      notIncluded: ["Transporte", "Cena (disponible como mejora en el lugar)"],
      importantInfo: ["Te confirmamos la hora del show después de reservar", "Lleva identificación o pasaporte", "Sin traje de baño, ropa deportiva ni camisas sin mangas", "Sin bolsas grandes, cámaras ni grabaciones", "Música fuerte y luces intermitentes; no recomendado para menores de 3 años", "El show empieza puntual y no tiene intermedio"],
      whatToBring: ["Identificación o pasaporte", "Comprobante de reserva", "Tarjeta o efectivo para extras"],
    },
    "whale-shark-snorkeling": {
      title: "Whale Shark Snorkeling Adventure",
      subtitle: "Nada junto a los gigantes gentiles del Caribe",
      description: "Navega mar adentro en el Caribe para encontrarte con el pez más grande del océano. Tras un briefing de seguridad y conservación, harás snorkel en grupos pequeños y guiados junto a los tiburones ballena en su hábitat natural, acompañado por guías certificados. El tour incluye una parada adicional de snorkel y ceviche fresco a bordo antes de regresar a tierra. Una experiencia única y estrictamente estacional, disponible de mayo a septiembre.",
      duration: "7-8 horas",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "Transporte redondo",
        "Guía bilingüe certificado",
        "Equipo de snorkel y chaleco salvavidas",
        "Nado con tiburón ballena en grupos pequeños",
        "Parada adicional de snorkel",
        "Ceviche fresco, snacks y bebidas a bordo",
        "Brazalete del parque marino",
      ],
      notIncluded: [
        "Servicio de fotos y video",
        "Propinas",
        "Souvenirs y bebidas adicionales",
      ],
      importantInfo: [
        "Tour estacional: disponible solo de mayo a septiembre",
        "Edad mínima: 5 años",
        "Los pasajeros deben saber nadar",
        "La salida es temprano por la mañana; favor de llegar puntual",
        "Solo se permite protector solar biodegradable",
        "No recomendado para mujeres embarazadas o personas propensas al mareo",
        "Sujeto a condiciones climáticas y de la autoridad marítima",
      ],
      whatToBring: [
        "Traje de baño y toalla",
        "Protector solar biodegradable",
        "Gorra y lentes de sol",
        "Cambio de ropa",
        "Efectivo o tarjeta para fotos, souvenirs y propinas",
      ],
    },
    "extreme-snorkeling-package": {
      title: "Extreme Adventuring + Snorkeling Adventure Package",
      subtitle: "Paquete Extreme Adventuring",
      description: "El combo definitivo: aventura en ATV por la selva y snorkel en el Caribe",
      duration: "8 horas",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "Aventura en ATV por la selva",
        "Snorkel en el Caribe",
        "Visita a cenote",
        "Circuito de tirolesas",
        "Snack junto a la playa",
        "Degustación de Tequila",
        "Espectáculo Maya"
      ],
      familyNote: {
        title: "¿Viajas con niños?",
        items: [
          {
            label: "Parque",
            text: "Los niños deben tener al menos 4 años y estar acompañados por un adulto que también haya comprado su entrada al parque.",
          },
          {
            label: "Snorkel",
            text: "Los niños pueden participar desde los 8 años, con un adulto que los acompañe en todo momento.",
          },
          {
            label: "ATV",
            text: "Los niños pueden ir en las cuatrimotos solo como pasajeros.",
          },
        ],
        footer: "¿Preguntas? Contáctanos, con gusto te ayudamos.",
      },
    },
    "full-experience-two-days": {
      title: "Full Experience Adventure Two Days ATV Package",
      subtitle: "Paquete Extreme Adventuring",
      description: "Dos días de pura aventura: explora cenotes, senderos en la selva y sitios mayas",
      duration: "2 días",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "2 días completos de aventura",
        "Paseo en ATV por la selva maya",
        "Visita a múltiples cenotes",
        "Circuitos de tirolesas",
        "Puentes interactivos",
        "Snacks regionales",
        "Degustación de Tequila",
        "Espectáculo Maya"
      ],
    },
    "snorkeling-cenote-package": {
      title: "Snorkeling Adventure with Cenote Adventure Package",
      subtitle: "Paquete Extreme Adventuring",
      description: "Descubre lo mejor de ambos mundos: snorkel en el Caribe y nada en cenotes mágicos",
      duration: "6 horas",
      transport: "redondo",
      languages: ["inglés", "español"],
      includes: [
        "Snorkel en el Gran Arrecife Maya",
        "3 cenotes privados",
        "Tiempo en Puerto Morelos",
        "Snack junto a la playa",
        "Degustación de Tequila"
      ],
    },
  }
};

const getTours = (language: "en" | "es"): Array<{
  id: string;
  image: string;
  galleryImages: string[];
  title: string;
  subtitle: string;
  description: string;
  duration: string;
  transport: string;
  languages: string[];
  includes: string[];
  notIncluded?: string[];
  importantInfo?: string[];
  whatToBring?: string[];
  familyNote?: {
    title: string;
    items: { label: string; text: string }[];
    footer: string;
  };
  rating: number;
  reviews: number;
  minAge: string;
  minPeople?: string;
  schedules: string[];
}> => [
  {
    id: "extreme-adventuring",
    image: mediaImg("/tour-images/extreme-adventuring-2.png", 1200),
    galleryImages: [
      media("/tour-images/extreme-adventuring-1.png"),
      media("/tour-images/extreme-adventuring-2.png"),
      media("/tour-images/extreme-adventuring-3.png"),
      media("/tour-images/extreme-adventuring-4.png"),
      media("/tour-images/extreme-adventuring-5.png"),
      media("/tour-images/extreme-adventuring-6.png"),
      media("/tour-images/extreme-adventuring-7.png"),
      media("/tour-images/extreme-adventuring-8.png")
    ],
    ...tourContent[language]["extreme-adventuring"],
    rating: 5.0,
    reviews: 3692,
    minAge: "4+",
    schedules: ["09:30", "13:30"],
  },
  {
    id: "extreme-horseback-riding",
    image: tourHorseback,
    galleryImages: [
      media("/tour-images/horseback-1.png"),
      media("/tour-images/horseback-2.png"),
      media("/tour-images/horseback-3.png")
    ],
    ...tourContent[language]["extreme-horseback-riding"],
    rating: 4.6,
    reviews: 1483,
    minAge: "6+",
    schedules: ["09:30", "13:30"],
  },
  {
    id: "cenote-adventuring",
    image: mediaImg("/tour-images/cenote-1.png", 1200),
    galleryImages: [
      media("/tour-images/cenote-1.png"),
      media("/tour-images/cenote-2.png"),
      media("/tour-images/cenote-3.png"),
      media("/tour-images/cenote-4.png"),
      media("/tour-images/cenote-5.png")
    ],
    ...tourContent[language]["cenote-adventuring"],
    rating: 4.5,
    reviews: 1982,
    minAge: "5+",
    schedules: ["09:30", "13:30"],
  },
  {
    id: "snorkeling-adventure",
    image: mediaImg("/tour-images/snorkeling-2.png", 1200),
    galleryImages: [
      mediaImg("/tour-images/snorkeling-2.png", 1200),
      media("/tour-images/snorkeling-1.png"),
      media("/tour-images/snorkeling-adventure-cover.jpg"),
      media("/tour-images/snorkeling-3.png"),
      media("/tour-images/snorkeling-4.png")
    ],
    ...tourContent[language]["snorkeling-adventure"],
    rating: 4.7,
    reviews: 1057,
    minAge: "6+",
    schedules: ["10:00", "14:00"],
  },
  {
    id: "private-snorkeling",
    image: mediaImg("/tour-images/snorkeling-1.png", 1200),
    galleryImages: [
      media("/tour-images/snorkeling-1.png"),
      media("/tour-images/snorkeling-adventure-cover.jpg"),
      media("/tour-images/snorkeling-3.png"),
      media("/tour-images/snorkeling-4.png")
    ],
    ...tourContent[language]["private-snorkeling"],
    rating: 4.8,
    reviews: 892,
    minAge: "6+",
    minPeople: "Min. 6 people",
    schedules: ["10:00", "14:00"],
  },
  {
    id: "city-taco-tour",
    image: tourTacos,
    galleryImages: [
      tourTacos,
      media("/tour-images/taco-1.png"),
      media("/tour-images/taco-2.png"),
      media("/tour-images/taco-3.png"),
      media("/tour-images/taco-4.png"),
      media("/tour-images/taco-5.png")
    ],
    ...tourContent[language]["city-taco-tour"],
    rating: 4.5,
    reviews: 1548,
    minAge: "5+",
    schedules: ["10:00", "14:00"],
  },
  {
    id: "wave-runner",
    image: media("/tour-images/wave-runner-1.jpeg"),
    galleryImages: [
      media("/tour-images/wave-runner-1.jpeg"),
      media("/tour-images/wave-runner-2.jpeg"),
      media("/tour-images/wave-runner-3.jpeg"),
      media("/tour-images/wave-runner-4.jpeg"),
      media("/tour-images/wave-runner-5.jpeg"),
      media("/tour-images/wave-runner-6.jpeg"),
    ],
    ...tourContent[language]["wave-runner"],
    rating: 4.7,
    reviews: 1245,
    minAge: "13+",
    schedules: ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"],
  },
  {
    id: "mayan-jungle-tour",
    image: media("/tour-images/mayan-jungle-tour-1.jpeg"),
    galleryImages: [
      media("/tour-images/mayan-jungle-tour-1.jpeg"),
      media("/tour-images/mayan-jungle-tour-2.jpeg"),
      media("/tour-images/mayan-jungle-tour-3.jpeg"),
      media("/tour-images/mayan-jungle-tour-4.jpeg"),
      media("/tour-images/mayan-jungle-tour-5.jpeg"),
      media("/tour-images/mayan-jungle-tour-6.jpeg"),
      media("/tour-images/mayan-jungle-tour-7.jpeg"),
      media("/tour-images/mayan-jungle-tour-8.jpeg"),
    ],
    ...tourContent[language]["mayan-jungle-tour"],
    rating: 4.6,
    reviews: 1832,
    minAge: "6+",
    schedules: ["09:00", "11:00", "13:00", "15:00"],
  },
  {
    id: "isla-mujeres",
    image: "/tour-images/wtd/isla-mujeres-catamaran.webp",
    galleryImages: ["/tour-images/wtd/isla-mujeres-catamaran.webp", "/tour-images/wtd/isla-mujeres-catamaran-2.webp"],
    ...tourContent[language]["isla-mujeres"],
    rating: 0, // sin reseñas propias: no se muestra calificación
    reviews: 0,
    minAge: language === "es" ? "8+ para snorkel" : "8+ to snorkel",
    schedules: ["10:00"],
  },
  {
    id: "holbox-plus-cenote",
    image: "/tour-images/wtd/holbox-hamacas.webp",
    galleryImages: ["/tour-images/wtd/holbox-hamacas.webp", "/tour-images/wtd/holbox-playa-arte.webp"],
    ...tourContent[language]["holbox-plus-cenote"],
    rating: 0,
    reviews: 0,
    minAge: language === "es" ? "Por confirmar" : "To be confirmed",
    schedules: [language === "es" ? "Por confirmar" : "To be confirmed"],
  },
  {
    id: "holbox-essentials",
    image: "/tour-images/wtd/holbox-playa-arte.webp",
    galleryImages: ["/tour-images/wtd/holbox-playa-arte.webp", "/tour-images/wtd/holbox-calle-murales.webp", "/tour-images/wtd/holbox-hamacas.webp"],
    ...tourContent[language]["holbox-essentials"],
    rating: 0,
    reviews: 0,
    minAge: language === "es" ? "Por confirmar" : "To be confirmed",
    schedules: [language === "es" ? "Por confirmar" : "To be confirmed"],
  },
  {
    id: "tulum-casa-tortuga",
    image: "/tour-images/wtd/tulum-ruinas.webp",
    galleryImages: ["/tour-images/wtd/tulum-ruinas.webp", "/tour-images/wtd/casa-tortuga-cenote.webp", "/tour-images/wtd/casa-tortuga-cenote-abierto.webp"],
    ...tourContent[language]["tulum-casa-tortuga"],
    rating: 0,
    reviews: 0,
    minAge: language === "es" ? "Por confirmar" : "To be confirmed",
    schedules: [language === "es" ? "Por confirmar" : "To be confirmed"],
  },
  {
    id: "kaan-luum-cenotes",
    image: "/tour-images/wtd/kaan-luum-laguna.webp",
    galleryImages: ["/tour-images/wtd/kaan-luum-laguna.webp", "/tour-images/wtd/kaan-luum-cenote.webp", "/tour-images/wtd/kaan-luum-hamaca.webp"],
    ...tourContent[language]["kaan-luum-cenotes"],
    rating: 0,
    reviews: 0,
    minAge: language === "es" ? "Por confirmar" : "To be confirmed",
    schedules: [language === "es" ? "Por confirmar" : "To be confirmed"],
  },
  {
    id: "cirque-du-soleil-joya",
    image: "/tour-images/wtd/joya-show.webp",
    galleryImages: ["/tour-images/wtd/joya-show.webp", "/tour-images/wtd/joya-teatro.webp"],
    ...tourContent[language]["cirque-du-soleil-joya"],
    rating: 0,
    reviews: 0,
    minAge: language === "es" ? "Por confirmar" : "To be confirmed",
    schedules: [language === "es" ? "Por confirmar" : "To be confirmed"],
  },
  {
    id: "whale-shark-snorkeling",
    image: whaleSharkCover,
    galleryImages: whaleSharkGallery,
    ...tourContent[language]["whale-shark-snorkeling"],
    rating: 4.9,
    reviews: 742,
    minAge: "5+",
    schedules: ["07:00"],
  },
  {
    id: "coco-bongo-cancun",
    image: "/tour-images/coco-bongo/coco-bongo-fiesta-confeti.webp",
    galleryImages: [
      "/tour-images/coco-bongo/coco-bongo-fiesta-confeti.webp",
      "/tour-images/coco-bongo/coco-bongo-show-escenario.webp",
      "/tour-images/coco-bongo/coco-bongo-gold-member-fiesta.webp",
      "/tour-images/coco-bongo/coco-bongo-front-row.webp",
      "/tour-images/coco-bongo/coco-bongo-barra.webp",
      "/tour-images/coco-bongo/coco-bongo-laser.webp",
      "/tour-images/coco-bongo/coco-bongo-show-luces.webp",
    ],
    ...tourContent[language]["coco-bongo-cancun"],
    ...getRatingData("tour-coco-bongo-cancun"),
    minAge: "18+",
    schedules: ["21:30"],
  },
  {
    id: "coco-bongo-playa-del-carmen",
    image: "/tour-images/coco-bongo/coco-bongo-playa-fachada.webp",
    galleryImages: [
      "/tour-images/coco-bongo/coco-bongo-playa-fachada.webp",
      "/tour-images/coco-bongo/coco-bongo-fiesta-confeti.webp",
      "/tour-images/coco-bongo/coco-bongo-gold-member-fiesta.webp",
      "/tour-images/coco-bongo/coco-bongo-show-escenario.webp",
      "/tour-images/coco-bongo/coco-bongo-barra.webp",
      "/tour-images/coco-bongo/coco-bongo-laser.webp",
    ],
    ...tourContent[language]["coco-bongo-playa-del-carmen"],
    ...getRatingData("tour-coco-bongo-playa-del-carmen"),
    minAge: "18+",
    schedules: ["22:00"],
  },
  {
    id: "extreme-snorkeling-package",
    image: media("/tour-images/extreme-combo-1.png"),
    galleryImages: [
      media("/tour-images/extreme-combo-1.png"),
      media("/tour-images/extreme-combo-2.png"),
      media("/tour-images/extreme-combo-3.png"),
      media("/tour-images/extreme-combo-4.png"),
      media("/tour-images/extreme-combo-5.png"),
      media("/tour-images/extreme-combo-6.png")
    ],
    ...tourContent[language]["extreme-snorkeling-package"],
    rating: 4.8,
    reviews: 892,
    minAge: "4+",
    schedules: ["09:30"],
  },
  {
    id: "full-experience-two-days",
    image: media("/tour-images/extreme-adventuring-1.png"),
    galleryImages: [
      media("/tour-images/extreme-adventuring-1.png"),
      media("/tour-images/cenote-1.png"),
      media("/tour-images/extreme-adventuring-3.png")
    ],
    ...tourContent[language]["full-experience-two-days"],
    rating: 4.9,
    reviews: 634,
    minAge: "6+",
    schedules: ["09:30"],
  },
  {
    id: "snorkeling-cenote-package",
    image: mediaImg("/tour-images/cenote-2.png", 1200),
    galleryImages: [
      mediaImg("/tour-images/cenote-2.png", 1200),
      media("/tour-images/cenote-1.png"),
      media("/tour-images/snorkeling-3.png")
    ],
    ...tourContent[language]["snorkeling-cenote-package"],
    rating: 4.7,
    reviews: 1124,
    minAge: "5+",
    schedules: ["09:30", "13:30"],
  },
];

export default function TourDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>();

  const tours = getTours(language);
  const tour = tours.find((t) => t.id === id);
  useSetWhatsAppMessage(tour ? getTourWhatsAppMessage(language, tour.title) : null);
  
  // Get pricing from centralized config
  const tourPricing = id ? getTourPricing(id) : undefined;

  if (!tour) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar language={language} onLanguageChange={setLanguage} forceOpaque />
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold mb-4">{t.tourNotFound}</h1>
          <Button onClick={() => navigate("/tours")}>{t.backToTours}</Button>
        </div>
        <Footer language={language} />
      </div>
    );
  }

  // Log warning if pricing is missing
  if (!tourPricing) {
    console.warn(`[PRICING WARNING] Missing pricing config for tour: ${id}`);
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={`${tour.title} | Margea Tours`}
        description={(tour.description || `${tour.title} — book a Riviera Maya tour direct with Margea. Instant confirmation.`).slice(0, 160)}
        path={`/tours/${id}`}
        image={tour.image}
        type="product"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: tour.title,
          description: tour.description,
          image: tour.image,
          brand: { "@type": "Brand", name: "Margea Travel" },
          ...(tourPricing && tourPricing.variants?.[0] && {
            offers: {
              "@type": "Offer",
              priceCurrency: tourPricing.currency || "USD",
              price: String(tourPricing.variants[0].adultPrice),
              availability: "https://schema.org/InStock",
              url: `https://margeatravel.com/tours/${id}`,
            },
          }),
        }}
      />
      <Navbar language={language} onLanguageChange={setLanguage} forceOpaque />
      
      <div className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/tours")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.backToTours}
          </Button>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Image and Info */}
            <div className="space-y-6">
              {/* Image Carousel */}
              {tour.galleryImages && tour.galleryImages.length > 0 ? (
                <Carousel className="w-full">
                  <CarouselContent>
                    {tour.galleryImages.map((image, index) => (
                      <CarouselItem key={index}>
                         <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                          <img
                            src={image}
                            alt={`${tour.title} - Image ${index + 1}`}
                            loading={index === 0 ? "eager" : "lazy"}
                            decoding="async"
                            fetchPriority={index === 0 ? "high" : "auto"}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="left-4" />
                  <CarouselNext className="right-4" />
                </Carousel>
              ) : (
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                  <img
                    src={tour.image}
                    alt={tour.title}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Title and Rating */}
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h1 className="text-3xl md:text-4xl font-bold flex-1">{tour.title}</h1>
                  <ShareButton title={tour.title} stopPropagation={false} />
                </div>
                <p className="text-xl text-muted-foreground mb-4">{tour.subtitle}</p>
                
                {tour.reviews > 0 && (
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold text-lg">{tour.rating.toFixed(1)}</span>
                  </div>
                  <span className="text-muted-foreground">
                    ({tour.reviews.toLocaleString()} {t.reviews})
                  </span>
                </div>
                )}

                <p className="text-lg mb-6">{tour.description}</p>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t.duration}</p>
                    <p className="font-medium">{tour.duration}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t.minAge}</p>
                    <p className="font-medium">{tour.minAge}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t.schedules}</p>
                    <p className="font-medium">{tour.schedules.join(" | ")}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Bus className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t.transport}</p>
                    <p className="font-medium capitalize">{language === "en" && tour.transport === "redondo" ? "round trip" : tour.transport}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 col-span-2">
                  <Globe className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t.languages}</p>
                    <p className="font-medium capitalize">{language === "en" ? tour.languages.join(" and ") : tour.languages.join(" y ")}</p>
                  </div>
                </div>
              </div>

              {/* Includes */}
              <Card className="p-6">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Check className="w-5 h-5" style={{ color: '#16A34A' }} />
                  {t.includes}
                </h3>
                <ul className="space-y-2">
                  {tour.includes.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#16A34A' }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
              {/* Traveling with kids */}
              {tour.familyNote && (
                <Card
                  className="p-6"
                  style={{
                    background: 'rgba(184,151,90,0.07)',
                    borderColor: 'rgba(184,151,90,0.25)',
                  }}
                >
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Info className="w-4 h-4" style={{ color: '#b8975a' }} />
                    {tour.familyNote.title}
                  </h3>
                  <ul className="space-y-2">
                    {tour.familyNote.items.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span
                          className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                          style={{ background: '#b8975a' }}
                        />
                        <span>
                          <span className="font-medium">{item.label}:</span> {item.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-sm mt-4" style={{ color: '#6b7280' }}>
                    {tour.familyNote.footer}
                  </p>
                </Card>
              )}
              {/* Not Included */}
              {tour.notIncluded && tour.notIncluded.length > 0 && (
                <Card className="p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <X className="w-5 h-5" style={{ color: '#DC2626' }} />
                    {t.notIncluded}
                  </h3>
                  <ul className="space-y-2">
                    {tour.notIncluded.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#DC2626' }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Important Information */}
              {tour.importantInfo && tour.importantInfo.length > 0 && (
                <Card className="p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                    {t.importantInfo}
                  </h3>
                  <ul className="space-y-2">
                    {tour.importantInfo.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-amber-500 mt-1">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* What to Bring */}
              {tour.whatToBring && tour.whatToBring.length > 0 && (
                <Card className="p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Backpack className="w-5 h-5 text-primary" />
                    {t.whatToBring}
                  </h3>
                  <ul className="space-y-2">
                    {tour.whatToBring.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>

            {/* Right Column - Booking Module */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              {tourPricing ? (
                <TourBookingModule
                  tourId={id!}
                  tourTitle={tour.title}
                  variants={tourPricing.variants}
                  timeSlots={tourPricing.timeSlots}
                  currency={tourPricing.currency}
                  defaultVariantId={selectedVariantId}
                  onVariantChange={setSelectedVariantId}
                  bokunExperienceId={tourPricing.bokunExperienceId}
                  seasonMonths={tourPricing.seasonMonths}
                  seasonNote={tourPricing.seasonNote}
                  closedWeekdays={tourPricing.closedWeekdays}
                  adultAgeLabel={tourPricing.adultAgeLabel}
                />
              ) : (
                <Card className="p-6">
                  <p className="text-center text-muted-foreground">{t.pricingNotAvailable}</p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer language={language} />
    </div>
  );
}

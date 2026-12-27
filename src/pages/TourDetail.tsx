import { useParams, useNavigate, Navigate } from "react-router-dom";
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
import { getLegacyRedirect } from "@/lib/legacy-routes";

const translations = {
  en: {
    backToTours: "Back to Tours",
    backToParks: "Back to Xcaret Parks",
    reviews: "reviews",
    duration: "Duration",
    minAge: "Min. Age",
    schedules: "Schedules",
    transport: "Transport",
    roundTrip: "round trip",
    languages: "Languages",
    includes: "Includes:",
    notIncluded: "Not Included:",
    optionalExtras: "Optional extras",
    importantInfo: "Important Information",
    whatToBring: "What to Bring",
    tourNotFound: "Tour not found",
    pricingNotAvailable: "Pricing not available for this tour. Please contact support.",
  },
  es: {
    backToTours: "Volver a Tours",
    backToParks: "Volver a Parques Xcaret",
    reviews: "reseñas",
    duration: "Duración",
    minAge: "Edad mínima",
    schedules: "Horarios",
    transport: "Transporte",
    roundTrip: "redondo",
    languages: "Idiomas",
    includes: "Incluye:",
    notIncluded: "No Incluido:",
    optionalExtras: "Extras opcionales",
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
    "sea-doo-jet-ski": {
      title: "Sea-Doo Jet Ski Cancún",
      subtitle: "Drive your own jet ski in the Mexican Caribbean",
      description: "Drive your own Sea-Doo across the turquoise water of Cancún, at your own pace and with your own music. We give you a safety briefing before departure, so no previous experience is needed.",
      duration: "1 hour",
      transport: "Not included",
      languages: [],
      includes: ["Sea-Doo jet ski for 1 hour, up to 2 people", "Life jackets", "Bluetooth audio for your music", "Safety briefing before departure"],
      notIncluded: ["Dock fee: $150 MXN per person, paid at the marina", "Transportation to the marina"],
      optionalExtras: ["Jet skis taken to your yacht: $300 MXN", "Photo and video package of your ride: ask us for the price"],
      importantInfo: [
        "Price is per jet ski, up to 2 people",
        "First departure 6:30 AM, last departure 5:00 PM",
        "Meeting point: Marina Kaybal, Blvd. Kukulcán Km 3.5, Hotel Zone",
        "Subject to availability and weather",
        "If the port is closed, the ride takes place in the lagoon or is canceled and refunded",
      ],
      whatToBring: ["Swimwear", "Biodegradable (reef-safe) sunscreen", "ID", "Money for the dock fee"],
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
        "Price is per wave runner, up to 2 people",
        "Runs in all weather except thunderstorms or harbor master closures",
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
        "Runs in all weather except thunderstorms or harbor master closures",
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
    "xcaret": {
      title: "Xcaret",
      subtitle: "Underground rivers, wildlife, culture and the México Espectacular show",
      description: "Spend a full day at Xcaret, the best-known eco-archaeological park in the Riviera Maya. Float along three underground rivers, relax at the beach and the natural pools, visit the Butterfly Pavilion, the Coral Reef Aquarium and the Aviary, and stay for the Xcaret México Espectacular night show. Choose admission only or add round-trip transportation from Cancún or Playa del Carmen.",
      duration: "Full day (park open 8:30 am–10:00 pm)",
      transport: "optional",
      languages: ["English", "Spanish"],
      includes: [
        "Three underground rivers, with a bag to keep your belongings dry",
        "Xcaret México Espectacular night show",
        "Beach, inlet and natural pools",
        "Butterfly Pavilion, Coral Reef Aquarium and Aviary",
        "Horse exhibition, Papantla Flying Men and pre-Hispanic dances",
        "Jungle trail, life jackets and inner tubes",
        "Lounge chairs, hammocks, restrooms, dressing rooms and showers",
        "Free parking and WiFi",
        "Round-trip hotel transportation when you choose an option with transportation",
      ],
      notIncluded: [
        "Food and drinks (see Xcaret Plus for the buffet)",
        "Lockers and snorkel gear: rented at the park (snorkel gear $10.99 USD plus a $25 USD refundable deposit)",
        "Optional activities, photos and souvenirs",
        "Gratuities",
      ],
      importantInfo: [
        "Park hours: every day, 8:30 am to 10:00 pm",
        "Admission only: you get to Xcaret on your own (Carretera Chetumal–Puerto Juárez Km 282, Playa del Carmen)",
        "With transportation: the pick-up time depends on your hotel; your Margea concierge confirms it after booking",
        "Price is per person; this option has no separate child price",
        "Children over 4.5 ft tall must show ID to verify their age",
        "Your Margea concierge confirms your tickets with the park after booking",
      ],
      whatToBring: [
        "Swimsuit and towel",
        "Biodegradable sunscreen",
        "Comfortable shoes and water shoes",
        "ID for children",
        "Cash or card for lockers, photos and souvenirs",
      ],
    },
    "xcaret-plus": {
      title: "Xcaret Plus",
      subtitle: "Xcaret with buffet lunch, Plus Area lockers and snorkel gear",
      description: "Xcaret Plus is the full version of a day at Xcaret: everything in the park (three underground rivers, beach and natural pools, Butterfly Pavilion, Coral Reef Aquarium, Aviary and the Xcaret México Espectacular night show) plus a buffet lunch with drinks, snorkel gear and access to the Plus Area with its own dressing rooms, restrooms and lockers. Choose admission only or add round-trip transportation from Cancún or Playa del Carmen.",
      duration: "Full day (park open 8:30 am–10:00 pm)",
      transport: "optional",
      languages: ["English", "Spanish"],
      includes: [
        "Plus Area: dressing rooms, restrooms and lockers",
        "Buffet lunch with unlimited non-alcoholic drinks and one beer per adult",
        "Snorkel gear and life jackets",
        "Three underground rivers, with a bag to keep your belongings dry",
        "Xcaret México Espectacular night show",
        "Beach, inlet and natural pools",
        "Butterfly Pavilion, Coral Reef Aquarium and Aviary",
        "Children's World",
        "Horse exhibition, Papantla Flying Men and pre-Hispanic dances",
        "Jungle trail, lounge chairs and hammocks",
        "Free parking, WiFi, ATM and shops",
        "Round-trip hotel transportation when you choose an option with transportation",
      ],
      notIncluded: [
        "Optional activities, photos and souvenirs",
        "Gratuities",
      ],
      importantInfo: [
        "Park hours: every day, 8:30 am to 10:00 pm",
        "Children ages 5 to 11 pay a reduced price; children under 4 enter free (ID required)",
        "Admission only: you get to Xcaret on your own (Carretera Chetumal–Puerto Juárez Km 282, Playa del Carmen)",
        "With transportation: the pick-up time depends on your hotel; your Margea concierge confirms it after booking",
        "Children over 4.5 ft tall must show ID to verify their age",
        "Your Margea concierge confirms your tickets with the park after booking",
      ],
      whatToBring: [
        "Swimsuit and towel",
        "Biodegradable sunscreen",
        "Comfortable shoes and water shoes",
        "ID for children",
        "Cash or card for photos and souvenirs",
      ],
    },
    "xel-ha": {
      title: "Xel-Há All Inclusive",
      subtitle: "Snorkeling in a natural inlet with food, drinks and gear included",
      description: "Xel-Há is a natural inlet where the river meets the Caribbean, set up as an all-inclusive park. Snorkel as long as you like, float down the river on inner tubes, climb the scenic lighthouse and ride its slide down, and explore jungle trails, cenotes and coves by foot or bicycle. Breakfast, buffet lunch, snacks and open bar are included. Choose admission only or add round-trip transportation from Cancún.",
      duration: "Full day (park open 8:30 am–6:00 pm)",
      transport: "optional",
      languages: ["English", "Spanish"],
      includes: [
        "Unlimited snorkeling in the inlet, with fins, mask and snorkel",
        "River floating on inner tubes",
        "Scenic lighthouse (131 ft / 40 m) with 360° views and a slide down",
        "Continental breakfast (9:30 to 11:30 am)",
        "Snack and lunch buffets (11:30 am to 5:30 pm)",
        "Domestic open bar and unlimited non-alcoholic drinks",
        "World of Adventure: zip-lines, five-meter jumps and rope games",
        "Jungle trails, cenotes and coves",
        "Children's playground",
        "Lounge chairs, hammocks, life jackets, inner tubes and bicycles",
        "Restrooms, dressing rooms, showers, lockers and a towel",
        "Free parking, WiFi, ATMs and shops",
        "Round-trip hotel transportation when you choose the option from Cancún",
      ],
      notIncluded: [
        "Optional activities, photos and souvenirs",
        "Gratuities",
      ],
      importantInfo: [
        "Park hours: every day, 8:30 am to 6:00 pm",
        "Admission only: you get to Xel-Há on your own",
        "With transportation from Cancún: the pick-up time depends on your hotel; your Margea concierge confirms it after booking",
        "Price is per person; this option has no separate child price",
        "Reservations and cancellations need 48 hours' notice; the date cannot be changed on the same day",
        "Children over 4.5 ft tall and under 12 must show ID to verify their age",
        "Your Margea concierge confirms your tickets with the park after booking",
      ],
      whatToBring: [
        "Swimsuit",
        "Biodegradable sunscreen",
        "Water shoes",
        "ID for children",
        "Cash or card for photos and souvenirs",
      ],
    },
    "xoximilco": {
      title: "Xoximilco",
      subtitle: "Mexican fiesta on a trajinera: dinner, open bar and live music",
      description: "Xoximilco is a Mexican party on the water in Cancún. You board a colorful trajinera (a traditional gondola) and cruise the canals at night with a host, while you taste a Mexican dinner menu, enjoy an open bar and listen to live mariachi, norteño, ranchero, jarana, marimba and banda music along the way. Choose admission only or add round-trip transportation from Cancún or Playa del Carmen.",
      duration: "About 3 hours (7:00 pm–11:00 pm)",
      transport: "optional",
      languages: ["English", "Spanish"],
      includes: [
        "Trajinera (Mexican gondola) ride through the canals",
        "Dinner with a Mexican tasting menu",
        "Open bar: beer, tequila, rum and vodka, plus soft drinks and aguas frescas",
        "Live music: mariachi, norteño, ranchero, jarana, marimba and banda",
        "A personal host with games and the story behind each dish",
        "Free parking, ATM and shops",
        "Round-trip hotel transportation when you choose an option with transportation",
      ],
      notIncluded: [
        "Photos and souvenirs",
        "Gratuities",
      ],
      importantInfo: [
        "Monday to Saturday, 7:00 pm to 11:00 pm (hours may change); closed on Sundays",
        "Check-in opens at 7:00 pm and the last boarding is at 8:30 pm",
        "Admission only: you get to Xoximilco on your own",
        "With transportation: the pick-up time depends on your hotel; your Margea concierge confirms it after booking",
        "Price is per person; this option has no separate child price",
        "Children over 4.5 ft tall and under 12 must show ID at the ticket booths",
        "Alcohol is served to adults only",
        "Your Margea concierge confirms your tickets with the park after booking",
      ],
      whatToBring: [
        "Comfortable clothes and shoes",
        "A light sweater for the night",
        "Cash or card for photos and souvenirs",
        "ID",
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
    "sea-doo-jet-ski": {
      title: "Sea-Doo Jet Ski Cancún",
      subtitle: "Maneja tu propio jet ski en el Caribe mexicano",
      description: "Maneja tu propio Sea-Doo en las aguas turquesa de Cancún, a tu ritmo y con tu música. Antes de salir te damos una explicación de seguridad, así que no necesitas experiencia.",
      duration: "1 hora",
      transport: "No incluido",
      languages: [],
      includes: ["Jet ski Sea-Doo por 1 hora, hasta 2 personas", "Chalecos salvavidas", "Audio Bluetooth para tu música", "Explicación de seguridad antes de salir"],
      notIncluded: ["Muelle: $150 MXN por persona, se paga en la marina", "Transporte a la marina"],
      optionalExtras: ["Llevar los jet skis a tu yate: $300 MXN", "Paquete de fotos y video de tu paseo: pregúntanos el precio"],
      importantInfo: [
        "El precio es por jet ski, hasta 2 personas",
        "Primera salida 6:30 AM, última salida 5:00 PM",
        "Punto de encuentro: Marina Kaybal, Blvd. Kukulcán Km 3.5, Zona Hotelera",
        "Sujeto a disponibilidad y clima",
        "Si el puerto está cerrado, el paseo se hace en la laguna o se cancela y se reembolsa",
      ],
      whatToBring: ["Traje de baño", "Bloqueador biodegradable", "Identificación", "Dinero para el muelle"],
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
        "El precio es por moto, hasta 2 personas",
        "Opera con cualquier clima, salvo tormenta eléctrica o aviso de capitanía de puerto",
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
        "Opera con cualquier clima, salvo tormenta eléctrica o aviso de capitanía de puerto",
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
    "xcaret": {
      title: "Xcaret",
      subtitle: "Ríos subterráneos, fauna, cultura y el show México Espectacular",
      description: "Pasa un día completo en Xcaret, el parque eco-arqueológico más conocido de la Riviera Maya. Flota por tres ríos subterráneos, descansa en la playa y las pozas naturales, visita el Mariposario, el Acuario de Arrecife de Coral y el Aviario, y quédate al show nocturno Xcaret México Espectacular. Elige solo la entrada o agrega transporte redondo desde Cancún o Playa del Carmen.",
      duration: "Día completo (parque abierto de 8:30 am a 10:00 pm)",
      transport: "opcional",
      languages: ["inglés", "español"],
      includes: [
        "Tres ríos subterráneos, con bolsa para mantener secas tus cosas",
        "Show nocturno Xcaret México Espectacular",
        "Playa, caleta y pozas naturales",
        "Mariposario, Acuario de Arrecife de Coral y Aviario",
        "Exhibición ecuestre, Voladores de Papantla y danzas prehispánicas",
        "Sendero por la selva, chalecos salvavidas y llantas flotantes",
        "Camastros, hamacas, baños, vestidores y regaderas",
        "Estacionamiento gratis y WiFi",
        "Transporte redondo desde tu hotel cuando eliges una opción con transporte",
      ],
      notIncluded: [
        "Alimentos y bebidas (el buffet viene en Xcaret Plus)",
        "Lockers y equipo de snorkel: se rentan en el parque (equipo de snorkel $10.99 USD más un depósito reembolsable de $25 USD)",
        "Actividades opcionales, fotos y souvenirs",
        "Propinas",
      ],
      importantInfo: [
        "Horario del parque: todos los días, de 8:30 am a 10:00 pm",
        "Solo entrada: llegas a Xcaret por tu cuenta (Carretera Chetumal–Puerto Juárez Km 282, Playa del Carmen)",
        "Con transporte: la hora de recogida depende de tu hotel; tu concierge de Margea te la confirma después de reservar",
        "El precio es por persona; esta opción no tiene precio de niño aparte",
        "Los niños de más de 1.40 m de estatura deben mostrar identificación para comprobar su edad",
        "Tu concierge de Margea confirma tus entradas con el parque después de reservar",
      ],
      whatToBring: [
        "Traje de baño y toalla",
        "Bloqueador biodegradable",
        "Zapatos cómodos y zapatos acuáticos",
        "Identificación de los niños",
        "Efectivo o tarjeta para lockers, fotos y souvenirs",
      ],
    },
    "xcaret-plus": {
      title: "Xcaret Plus",
      subtitle: "Xcaret con buffet, lockers del Área Plus y equipo de snorkel",
      description: "Xcaret Plus es la versión completa de un día en Xcaret: todo lo del parque (tres ríos subterráneos, playa y pozas naturales, Mariposario, Acuario de Arrecife de Coral, Aviario y el show nocturno Xcaret México Espectacular) más comida buffet con bebidas, equipo de snorkel y acceso al Área Plus, con sus propios vestidores, baños y lockers. Elige solo la entrada o agrega transporte redondo desde Cancún o Playa del Carmen.",
      duration: "Día completo (parque abierto de 8:30 am a 10:00 pm)",
      transport: "opcional",
      languages: ["inglés", "español"],
      includes: [
        "Área Plus: vestidores, baños y lockers",
        "Comida buffet con bebidas sin alcohol ilimitadas y una cerveza por adulto",
        "Equipo de snorkel y chalecos salvavidas",
        "Tres ríos subterráneos, con bolsa para mantener secas tus cosas",
        "Show nocturno Xcaret México Espectacular",
        "Playa, caleta y pozas naturales",
        "Mariposario, Acuario de Arrecife de Coral y Aviario",
        "Mundo de Niños",
        "Exhibición ecuestre, Voladores de Papantla y danzas prehispánicas",
        "Sendero por la selva, camastros y hamacas",
        "Estacionamiento gratis, WiFi, cajero y tiendas",
        "Transporte redondo desde tu hotel cuando eliges una opción con transporte",
      ],
      notIncluded: [
        "Actividades opcionales, fotos y souvenirs",
        "Propinas",
      ],
      importantInfo: [
        "Horario del parque: todos los días, de 8:30 am a 10:00 pm",
        "Los niños de 5 a 11 años pagan precio reducido; los menores de 4 años entran gratis (se pide identificación)",
        "Solo entrada: llegas a Xcaret por tu cuenta (Carretera Chetumal–Puerto Juárez Km 282, Playa del Carmen)",
        "Con transporte: la hora de recogida depende de tu hotel; tu concierge de Margea te la confirma después de reservar",
        "Los niños de más de 1.40 m de estatura deben mostrar identificación para comprobar su edad",
        "Tu concierge de Margea confirma tus entradas con el parque después de reservar",
      ],
      whatToBring: [
        "Traje de baño y toalla",
        "Bloqueador biodegradable",
        "Zapatos cómodos y zapatos acuáticos",
        "Identificación de los niños",
        "Efectivo o tarjeta para fotos y souvenirs",
      ],
    },
    "xel-ha": {
      title: "Xel-Há All Inclusive",
      subtitle: "Snorkel en una caleta natural con alimentos, bebidas y equipo incluidos",
      description: "Xel-Há es una caleta natural donde el río se une con el Caribe, convertida en un parque todo incluido. Haz snorkel todo el tiempo que quieras, flota por el río en llantas, sube al faro mirador y baja por su tobogán, y recorre senderos de selva, cenotes y caletas a pie o en bicicleta. Incluye desayuno, comida buffet, snacks y barra libre. Elige solo la entrada o agrega transporte redondo desde Cancún.",
      duration: "Día completo (parque abierto de 8:30 am a 6:00 pm)",
      transport: "opcional",
      languages: ["inglés", "español"],
      includes: [
        "Snorkel ilimitado en la caleta, con aletas, visor y snorkel",
        "Recorrido por el río en llantas flotantes",
        "Faro mirador (40 m) con vista de 360° y tobogán de bajada",
        "Desayuno continental (9:30 a 11:30 am)",
        "Buffets de snacks y comida (11:30 am a 5:30 pm)",
        "Barra libre nacional y bebidas sin alcohol ilimitadas",
        "Mundo de Aventura: tirolesas, saltos de cinco metros y juegos de cuerdas",
        "Senderos por la selva, cenotes y caletas",
        "Área de juegos para niños",
        "Camastros, hamacas, chalecos salvavidas, llantas y bicicletas",
        "Baños, vestidores, regaderas, lockers y una toalla",
        "Estacionamiento gratis, WiFi, cajeros y tiendas",
        "Transporte redondo desde tu hotel cuando eliges la opción desde Cancún",
      ],
      notIncluded: [
        "Actividades opcionales, fotos y souvenirs",
        "Propinas",
      ],
      importantInfo: [
        "Horario del parque: todos los días, de 8:30 am a 6:00 pm",
        "Solo entrada: llegas a Xel-Há por tu cuenta",
        "Con transporte desde Cancún: la hora de recogida depende de tu hotel; tu concierge de Margea te la confirma después de reservar",
        "El precio es por persona; esta opción no tiene precio de niño aparte",
        "Las reservaciones y cancelaciones requieren 48 horas de anticipación; la fecha no se puede cambiar el mismo día",
        "Los niños de más de 1.40 m de estatura y menores de 12 años deben mostrar identificación para comprobar su edad",
        "Tu concierge de Margea confirma tus entradas con el parque después de reservar",
      ],
      whatToBring: [
        "Traje de baño",
        "Bloqueador biodegradable",
        "Zapatos acuáticos",
        "Identificación de los niños",
        "Efectivo o tarjeta para fotos y souvenirs",
      ],
    },
    "xoximilco": {
      title: "Xoximilco",
      subtitle: "Fiesta mexicana en trajinera: cena, barra libre y música en vivo",
      description: "Xoximilco es una fiesta mexicana sobre el agua en Cancún. Subes a una trajinera de colores y recorres los canales de noche con un anfitrión, mientras pruebas una cena de degustación mexicana, disfrutas de barra libre y escuchas mariachi, norteño, ranchero, jarana, marimba y banda en vivo durante el recorrido. Elige solo la entrada o agrega transporte redondo desde Cancún o Playa del Carmen.",
      duration: "Unas 3 horas (7:00 pm a 11:00 pm)",
      transport: "opcional",
      languages: ["inglés", "español"],
      includes: [
        "Paseo en trajinera por los canales",
        "Cena con menú de degustación mexicano",
        "Barra libre: cerveza, tequila, ron y vodka, además de refrescos y aguas frescas",
        "Música en vivo: mariachi, norteño, ranchero, jarana, marimba y banda",
        "Anfitrión personal con juegos y la historia de cada platillo",
        "Estacionamiento gratis, cajero y tiendas",
        "Transporte redondo desde tu hotel cuando eliges una opción con transporte",
      ],
      notIncluded: [
        "Fotos y souvenirs",
        "Propinas",
      ],
      importantInfo: [
        "De lunes a sábado, de 7:00 pm a 11:00 pm (el horario puede cambiar); cerrado los domingos",
        "El registro abre a las 7:00 pm y el último abordaje es a las 8:30 pm",
        "Solo entrada: llegas a Xoximilco por tu cuenta",
        "Con transporte: la hora de recogida depende de tu hotel; tu concierge de Margea te la confirma después de reservar",
        "El precio es por persona; esta opción no tiene precio de niño aparte",
        "Los niños de más de 1.40 m de estatura y menores de 12 años deben mostrar identificación en taquilla",
        "Las bebidas alcohólicas se sirven solo a adultos",
        "Tu concierge de Margea confirma tus entradas con el parque después de reservar",
      ],
      whatToBring: [
        "Ropa y zapatos cómodos",
        "Un suéter ligero para la noche",
        "Efectivo o tarjeta para fotos y souvenirs",
        "Identificación",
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
  /** Paid extras the guest can add */
  optionalExtras?: string[];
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
    minPeople: "Up to 6 people per boat",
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
    id: "sea-doo-jet-ski",
    image: "/tour-images/jet-ski/sea-doo-1.webp",
    galleryImages: [1, 2, 3, 4, 5, 6].map((n) => `/tour-images/jet-ski/sea-doo-${n}.webp`),
    ...tourContent[language]["sea-doo-jet-ski"],
    rating: 0,
    reviews: 0,
    minAge: "",
    schedules: [language === "es" ? "6:30 AM a 5:00 PM" : "6:30 AM to 5:00 PM"],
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
    image: mediaImg("/property-images/isla-mujeres-hero.webp", 1200),
    galleryImages: [
      mediaImg("/property-images/isla-mujeres-hero.webp", 1200),
      media("/tour-images/snorkeling-reef-hero.jpg"),
    ],
    ...tourContent[language]["isla-mujeres"],
    rating: 0, // sin reseñas propias: no se muestra calificación
    reviews: 0,
    minAge: language === "es" ? "8+ para snorkel" : "8+ to snorkel",
    schedules: ["10:00", "13:00"],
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
    id: "xcaret",
    image: "/tour-images/xcaret/xcaret-caleta-vista-aerea.webp",
    galleryImages: [
      "/tour-images/xcaret/xcaret-caleta-vista-aerea.webp",
      "/tour-images/xcaret/xcaret-alas-mosaico.webp",
      "/tour-images/xcaret/xcaret-playa-familia.webp",
      "/tour-images/xcaret/xcaret-playa-caribe.webp",
    ],
    ...tourContent[language]["xcaret"],
    rating: 0,
    reviews: 0,
    minAge: language === "es" ? "Todas las edades" : "All ages",
    schedules: ["08:30"],
  },
  {
    id: "xcaret-plus",
    image: "/tour-images/xcaret-plus/xcaret-plus-cascada-entrada.webp",
    galleryImages: [
      "/tour-images/xcaret-plus/xcaret-plus-cascada-entrada.webp",
      "/tour-images/xcaret-plus/xcaret-plus-rio-subterraneo.webp",
      "/tour-images/xcaret-plus/xcaret-plus-danzas-prehispanicas.webp",
      "/tour-images/xcaret-plus/xcaret-plus-flamingos-familia.webp",
    ],
    ...tourContent[language]["xcaret-plus"],
    rating: 0,
    reviews: 0,
    minAge: language === "es" ? "Todas las edades" : "All ages",
    schedules: ["08:30"],
  },
  {
    id: "xel-ha",
    image: "/tour-images/xel-ha/xel-ha-caleta-vista-aerea.webp",
    galleryImages: [
      "/tour-images/xel-ha/xel-ha-caleta-vista-aerea.webp",
      "/tour-images/xel-ha/xel-ha-cuerdas-caleta.webp",
      "/tour-images/xel-ha/xel-ha-bicicletas-selva.webp",
      "/tour-images/xel-ha/xel-ha-hamaca-caleta.webp",
    ],
    ...tourContent[language]["xel-ha"],
    rating: 0,
    reviews: 0,
    minAge: language === "es" ? "Todas las edades" : "All ages",
    schedules: ["08:30"],
  },
  {
    id: "xoximilco",
    image: "/tour-images/xoximilco/xoximilco-fiesta-trajinera.webp",
    galleryImages: [
      "/tour-images/xoximilco/xoximilco-fiesta-trajinera.webp",
      "/tour-images/xoximilco/xoximilco-trajineras-noche.webp",
      "/tour-images/xoximilco/xoximilco-grupo-trajinera.webp",
      "/tour-images/xoximilco/xoximilco-baile-plaza.webp",
    ],
    ...tourContent[language]["xoximilco"],
    rating: 0,
    reviews: 0,
    minAge: language === "es" ? "Todas las edades" : "All ages",
    schedules: ["19:00"],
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
    rating: 0,
    reviews: 0,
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
    rating: 0,
    reviews: 0,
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
  const isPark = ["xcaret", "xcaret-plus", "xel-ha", "xoximilco"].includes(id || "");
  useSetWhatsAppMessage(tour ? getTourWhatsAppMessage(language, tour.title) : null);
  
  // Get pricing from centralized config
  const tourPricing = id ? getTourPricing(id) : undefined;

  if (!tour) {
    const redirect = getLegacyRedirect(`/tours/${id}`);
    if (redirect) return <Navigate to={redirect} replace />;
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
            onClick={() => navigate(isPark ? "/xcaret-parks" : "/tours")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {isPark ? t.backToParks : t.backToTours}
          </Button>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Image and Info */}
            <div className="space-y-6">
              {/* Image Carousel */}
              {tour.galleryImages && tour.galleryImages.length > 0 ? (
                <Carousel className="w-full" opts={{ loop: true }}>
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

                {tour.minAge && (
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t.minAge}</p>
                    <p className="font-medium">{tour.minAge}</p>
                  </div>
                </div>
                )}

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

                {tour.languages.length > 0 && (
                <div className="flex items-center gap-2 col-span-2">
                  <Globe className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t.languages}</p>
                    <p className="font-medium capitalize">{language === "en" ? tour.languages.join(" and ") : tour.languages.join(" y ")}</p>
                  </div>
                </div>
                )}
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

              {/* Optional extras */}
              {tour.optionalExtras && tour.optionalExtras.length > 0 && (
                <Card className="p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Info className="w-5 h-5" style={{ color: '#b8975a' }} />
                    {t.optionalExtras}
                  </h3>
                  <ul className="space-y-2">
                    {tour.optionalExtras.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span style={{ color: '#b8975a' }}>+</span>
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
                  childAgeLabel={tourPricing.childAgeLabel}
                  unit={tourPricing.unit}
                  payOnSite={tourPricing.payOnSite}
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

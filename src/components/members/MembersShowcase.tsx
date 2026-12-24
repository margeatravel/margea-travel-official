import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const STORAGE =
  "https://qikiiopqmiwsedpvxjqx.supabase.co/storage/v1";

const STEPS = [
  {
    n: 1,
    title: "Create your free account",
    desc: "Sign up in under a minute. No fees, no commitment.",
    img: "/members/rooftop-pool-sea-view.jpg",
    alt: "Rooftop pool overlooking the Caribbean in Puerto Morelos",
  },
  {
    n: 2,
    title: "Make your first direct booking",
    desc: "Pick your stay and book with us directly — no platform fees.",
    img: "/property-images/la-amada/la-amada-01.jpg",
    alt: "Terrace lounge of a condo at La Amada, Playa Mujeres",
  },
  {
    n: 3,
    title: "Enjoy member benefits on every stay",
    desc: "Points, upgrades and curated experiences from your very first trip.",
    img: `${STORAGE}/render/image/public/site-images/tour-images/cenote-1.png?width=1200&quality=78&format=webp`,
    alt: "Paddle boarding in a cenote in the Riviera Maya",
  },
];

const AUTO_MS = 4500;

/** "It's Simple" — tap a step to see it; steps also advance on their own. */
export function MembersHowItWorks() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setActive((a) => (a + 1) % STEPS.length), AUTO_MS);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <section className="py-20 md:py-28 bg-[#f7f6f3]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="font-cormorant text-3xl md:text-5xl text-[#1d2839] mb-4">
            It's Simple.
          </h2>
          <div className="w-16 h-[2px] bg-[#c9a96e] mx-auto" />
        </div>

        <div
          className="grid md:grid-cols-2 gap-8 md:gap-12 items-center"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Photo that changes with the selected step */}
          <div className="relative aspect-[4/3] rounded-[20px] overflow-hidden shadow-xl bg-[#1d2839]">
            {STEPS.map((s, i) => (
              <img
                key={s.n}
                src={s.img}
                alt={s.alt}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                  i === active ? "opacity-100 scale-100" : "opacity-0 scale-105"
                }`}
              />
            ))}
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#1d2839]/70 to-transparent" />
            <div className="absolute bottom-4 left-5 flex items-center gap-2">
              {STEPS.map((s, i) => (
                <button
                  key={s.n}
                  type="button"
                  aria-label={`Step ${s.n}`}
                  onClick={() => setActive(i)}
                  className={`h-[6px] rounded-full transition-all duration-300 ${
                    i === active ? "w-8 bg-[#c9a96e]" : "w-3 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-3">
            {STEPS.map((s, i) => {
              const on = i === active;
              return (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  className={`w-full text-left flex items-start gap-4 p-5 rounded-[16px] border transition-all duration-300 ${
                    on
                      ? "bg-white border-[#c9a96e]/60 shadow-md"
                      : "bg-transparent border-transparent hover:bg-white/60"
                  }`}
                >
                  <span
                    className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-cormorant text-2xl font-semibold transition-colors duration-300 ${
                      on
                        ? "bg-[#c9a96e] text-[#1d2839] shadow-lg shadow-[#c9a96e]/20"
                        : "bg-[#1d2839]/8 text-[#1d2839]/60 border border-[#1d2839]/15"
                    }`}
                  >
                    {s.n}
                  </span>
                  <span>
                    <span className="block font-cormorant text-xl md:text-2xl text-[#1d2839] leading-tight">
                      {s.title}
                    </span>
                    <span
                      className={`block font-inter text-[14px] text-[#1d2839]/70 leading-relaxed overflow-hidden transition-all duration-300 ${
                        on ? "max-h-24 opacity-100 mt-2" : "max-h-0 opacity-0"
                      }`}
                    >
                      {s.desc}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

const EXPLORE = [
  {
    title: "Oceanfront stays",
    tag: "Stays",
    to: "/stays",
    img: "/property-images/distrito-morelos/distrito-morelos-01.jpg",
  },
  {
    title: "Private yachts",
    tag: "Yachts",
    to: "/yachts",
    img: "/blog/yate-privado-cancun.webp",
  },
  {
    title: "Hidden cenotes",
    tag: "Tours",
    to: "/tours",
    img: `${STORAGE}/render/image/public/site-images/tour-images/cenote-3.png?width=900&quality=78&format=webp`,
  },
  {
    title: "Whale shark season",
    tag: "Tours",
    to: "/tours",
    img: "/whale-shark/whale-shark-2.webp",
  },
  {
    title: "Akumal beach days",
    tag: "Stays",
    to: "/stays",
    img: `${STORAGE}/object/public/site-images/tour-images/akumal-beach.jpg`,
  },
  {
    title: "Slow days in Tulum",
    tag: "Stays",
    to: "/stays",
    img: `${STORAGE}/object/public/site-images/hotel-images/anayiose-hero-1.jpeg`,
  },
];

/** Swipeable photo row: each card opens that part of the site. */
export function MembersExplore() {
  const ref = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <section className="py-20 md:py-24 bg-white overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-[#c9a96e] mb-2">
              Explore
            </p>
            <h2 className="font-cormorant text-3xl md:text-5xl text-[#1d2839]">
              What members enjoy
            </h2>
          </div>
          <div className="hidden md:flex gap-2">
            <button
              type="button"
              aria-label="Previous"
              onClick={() => scrollBy(-1)}
              className="w-11 h-11 rounded-full border border-[#1d2839]/15 flex items-center justify-center text-[#1d2839] hover:bg-[#1d2839] hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => scrollBy(1)}
              className="w-11 h-11 rounded-full border border-[#1d2839]/15 flex items-center justify-center text-[#1d2839] hover:bg-[#1d2839] hover:text-white transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={ref}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory px-6 md:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] [scroll-padding-inline:1.5rem] md:[scroll-padding-inline:max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {EXPLORE.map((c) => (
          <Link
            key={c.title}
            to={c.to}
            className="group relative flex-shrink-0 snap-start w-[78%] sm:w-[46%] md:w-[31%] lg:w-[23rem] aspect-[4/5] rounded-[20px] overflow-hidden bg-[#1d2839]"
          >
            <img
              src={c.img}
              alt={c.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1d2839]/85 via-[#1d2839]/10 to-transparent" />
            <span className="absolute top-4 left-4 inline-block px-3 py-1 rounded-full bg-white/90 text-[10px] font-inter uppercase tracking-[0.15em] text-[#1d2839]">
              {c.tag}
            </span>
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h3 className="font-cormorant text-2xl text-white mb-2">{c.title}</h3>
              <span className="inline-flex items-center gap-2 font-inter text-[12px] uppercase tracking-[0.12em] text-[#c9a96e] translate-y-1 opacity-80 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                Explore <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

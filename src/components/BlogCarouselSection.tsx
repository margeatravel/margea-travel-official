import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { BlogCard } from "@/components/BlogCard";
import { postsByLang } from "@/lib/blog";
import type { Language } from "@/components/LanguageToggle";

const copy = {
  en: { eyebrow: "Travel Journal", title: "From Our Blog", viewAll: "View All Articles" },
  es: { eyebrow: "Diario de Viaje", title: "Nuestro Blog", viewAll: "Ver Todos los Artículos" },
};

export function BlogCarouselSection({ language }: { language: Language }) {
  const t = copy[language];
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  useEffect(() => {
    if (!api) return;
    const update = () => {
      setSnapCount(api.scrollSnapList().length);
      setSelected(api.selectedScrollSnap());
    };
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return (
    <section className="py-16 md:py-24 px-5 md:px-4 bg-[#f7f6f3]">
      <div className="max-w-[1280px] mx-auto">
        <div className="flex items-center justify-between mb-14">
          <div>
            <span className="eyebrow block mb-3">{t.eyebrow}</span>
            <h2 className="font-cormorant font-light text-[32px] md:text-[44px] text-[#1d2839]">{t.title}</h2>
          </div>
          <Link
            to={`/${language}/blog`}
            className="group hidden sm:flex items-center gap-1.5 font-inter font-medium text-[13px] text-[#1d2839] hover:text-[#b8975a] transition-colors duration-200"
          >
            {t.viewAll}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        <Carousel
          setApi={setApi}
          opts={{ align: "start", loop: true }}
          plugins={[Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })]}
          className="relative"
        >
          <CarouselContent className="-ml-6">
            {postsByLang(language).map((post) => (
              <CarouselItem key={post.slug} className="pl-6 basis-full sm:basis-1/2 lg:basis-1/3">
                <BlogCard post={post} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex -left-5 bg-white border-[rgba(29,40,57,0.15)] text-[#1d2839]" />
          <CarouselNext className="hidden md:flex -right-5 bg-white border-[rgba(29,40,57,0.15)] text-[#1d2839]" />
        </Carousel>

        {snapCount > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: snapCount }).map((_, i) => (
              <button
                key={i}
                aria-label={`Slide ${i + 1}`}
                onClick={() => api?.scrollTo(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === selected ? "w-6 bg-[#b8975a]" : "w-2 bg-[#1d2839]/20"
                }`}
              />
            ))}
          </div>
        )}

        <Link
          to={`/${language}/blog`}
          className="sm:hidden flex items-center justify-center gap-1.5 font-inter font-medium text-[13px] text-[#1d2839] hover:text-[#b8975a] transition-colors duration-200 mt-6 min-h-[44px]"
        >
          {t.viewAll}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

import { cn } from "@/lib/utils";
import { ReactNode, useEffect, useState } from "react";

interface ActivityHeroProps {
  title: string;
  subtitle: string;
  backgroundImage: string;
  /** Optional: several images shown as a crossfading carousel (backgroundImage is ignored). */
  backgroundImages?: string[];
  children?: ReactNode;
  className?: string;
}

export function ActivityHero({ 
  title, 
  subtitle, 
  backgroundImage,
  backgroundImages,
  children,
  className 
}: ActivityHeroProps) {
  const slides = backgroundImages && backgroundImages.length > 0 ? backgroundImages : [backgroundImage];
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const id = window.setInterval(() => setCurrent((c) => (c + 1) % slides.length), 5000);
    return () => window.clearInterval(id);
  }, [slides.length, current]);

  return (
    <section 
      className={cn(
        "relative min-h-[50vh] flex items-center justify-center overflow-hidden pt-16",
        className
      )}
    >
      {/* Background Image(s) */}
      {slides.map((src, i) => (
        <div
          key={src}
          aria-hidden={i !== current}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out"
          style={{ backgroundImage: `url('${src}')`, opacity: i === current ? 1 : 0 }}
        />
      ))}

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40" />
      
      {/* Content */}
      <div className="max-w-[1280px] mx-auto px-4 relative z-10 py-16 md:py-24 w-full">
        <div className="max-w-4xl mx-auto text-center">
          <h1 
            className="!text-white mb-4 md:mb-6 animate-[hero-fade-in_0.6s_ease-out_forwards]"
            style={{ opacity: 0, color: '#ffffff' }}
          >
            {title}
          </h1>
          
          <p 
            className="text-lg md:text-xl text-white/95 max-w-3xl mx-auto font-inter animate-[hero-slide-up_0.5s_ease-out_0.15s_forwards]"
            style={{ opacity: 0 }}
          >
            {subtitle}
          </p>
          
          {children && (
            <div 
              className="mt-6 md:mt-8 animate-[hero-slide-up_0.5s_ease-out_0.3s_forwards]"
              style={{ opacity: 0 }}
            >
              {children}
            </div>
          )}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-5 left-0 right-0 z-10 flex justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Foto ${i + 1}`}
              onClick={() => setCurrent(i)}
              className={cn(
                "h-2 rounded-full transition-all",
                i === current ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}

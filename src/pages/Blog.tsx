import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ActivityHero } from "@/components/ActivityHero";
import { BlogCard } from "@/components/BlogCard";
import { useLanguage } from "@/components/LanguageToggle";
import { sortedBlogPosts } from "@/data/blog-posts";

const copy = {
  en: {
    title: "Margea Travel Journal",
    subtitle: "Guides, tips and inspiration for your trip to Cancún and the Riviera Maya.",
  },
  es: {
    title: "Blog de Viajes Margea",
    subtitle: "Guías, tips e inspiración para tu viaje a Cancún y la Riviera Maya.",
  },
};

const Blog = () => {
  const { language, setLanguage } = useLanguage();
  const t = copy[language];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Blog | Margea Travel — Riviera Maya Travel Guides"
        description="Travel guides and tips for Cancún, Puerto Morelos, Akumal, Tulum and the Riviera Maya: cenotes, tours, yachts and where to stay."
        path="/blog"
      />
      <Navbar language={language} onLanguageChange={setLanguage} />
      <ActivityHero title={t.title} subtitle={t.subtitle} backgroundImage={sortedBlogPosts[0]?.image} />

      <section className="py-16 md:py-24 px-5 md:px-4 bg-[#f7f6f3]">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedBlogPosts.map((post) => (
            <BlogCard key={post.slug} post={post} language={language} />
          ))}
        </div>
      </section>

      <Footer language={language} />
    </div>
  );
};

export default Blog;

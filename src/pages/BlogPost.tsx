import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BlogCard } from "@/components/BlogCard";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageToggle";
import { formatBlogDate, getBlogPost, sortedBlogPosts } from "@/data/blog-posts";
import NotFound from "./NotFound";

const BlogPost = () => {
  const { slug = "" } = useParams();
  const { language, setLanguage } = useLanguage();
  const post = getBlogPost(slug);

  if (!post) return <NotFound />;

  const c = post[language];
  const related = sortedBlogPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={`${post.en.title} | Margea Travel`}
        description={post.en.excerpt}
        path={`/blog/${post.slug}`}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.en.title,
          description: post.en.excerpt,
          datePublished: post.date,
          author: { "@type": "Organization", name: "Margea Travel" },
          publisher: { "@type": "Organization", name: "Margea Travel" },
          mainEntityOfPage: `https://margeatravel.com/blog/${post.slug}`,
        }}
      />
      <Navbar language={language} onLanguageChange={setLanguage} />

      {/* Hero */}
      <section className="relative min-h-[55vh] flex items-end overflow-hidden pt-16">
        <img src={post.image} alt={c.title} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1d2839]/90 via-[#1d2839]/40 to-[#1d2839]/30" />
        <div className="relative max-w-[820px] mx-auto w-full px-5 md:px-4 pb-12">
          <span className="inline-block bg-white/90 text-[#1d2839] font-inter font-medium text-[11px] uppercase tracking-[0.12em] px-3 py-1 rounded-full mb-4">
            {c.category}
          </span>
          <h1 className="font-cormorant font-light text-[36px] md:text-[54px] leading-[1.1] text-white mb-4">{c.title}</h1>
          <div className="flex items-center gap-4 text-white/75 font-inter text-[13px]">
            <span>{formatBlogDate(post.date, language)}</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {post.readMinutes} min
            </span>
          </div>
        </div>
      </section>

      {/* Body */}
      <article className="max-w-[720px] mx-auto px-5 md:px-4 py-14 md:py-20">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 font-inter text-[13px] text-[#6b7280] hover:text-[#b8975a] mb-10"
        >
          <ArrowLeft className="h-4 w-4" /> {language === "es" ? "Volver al blog" : "Back to blog"}
        </Link>
        <p className="font-cormorant text-[24px] leading-[1.5] text-[#1d2839] mb-10">{c.excerpt}</p>
        {c.sections.map((s, i) => (
          <div key={i} className="mb-8">
            {s.heading && (
              <h2 className="font-cormorant font-normal text-[30px] text-[#1d2839] mb-4">{s.heading}</h2>
            )}
            {s.paragraphs.map((p, j) => (
              <p key={j} className="font-inter text-[16px] leading-[1.8] text-[#374151] mb-4">
                {p}
              </p>
            ))}
          </div>
        ))}

        {post.cta && (
          <div className="mt-12 rounded-[10px] bg-[#1d2839] p-8 text-center">
            <p className="font-cormorant text-[26px] text-white mb-5">
              {language === "es" ? "¿Listo para vivirlo?" : "Ready to experience it?"}
            </p>
            <Button asChild className="bg-[#b8975a] hover:bg-[#a6864d] text-white">
              <Link to={post.cta.to}>
                {post.cta[language]} <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
        )}
      </article>

      {/* Related */}
      {related.length > 0 && (
        <section className="py-16 md:py-20 px-5 md:px-4 bg-[#f7f6f3]">
          <div className="max-w-[1280px] mx-auto">
            <h2 className="font-cormorant font-light text-[32px] md:text-[40px] text-[#1d2839] mb-10">
              {language === "es" ? "Más artículos" : "More articles"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <BlogCard key={p.slug} post={p} language={language} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer language={language} />
    </div>
  );
};

export default BlogPost;

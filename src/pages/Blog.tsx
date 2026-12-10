import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ActivityHero } from "@/components/ActivityHero";
import { BlogCard } from "@/components/BlogCard";
import { useLanguage, type Language } from "@/components/LanguageToggle";
import { categoryUrl, postsByLang, SITE_URL, UI } from "@/lib/blog";
import NotFound from "./NotFound";

const Blog = ({ lang }: { lang: Language }) => {
  const { category } = useParams();
  const { setLanguage } = useLanguage();
  const navigate = useNavigate();
  const t = UI[lang];
  const posts = postsByLang(lang);
  const categories = Array.from(new Map(posts.map((p) => [p.categorySlug, p.category])).entries());
  const shown = category ? posts.filter((p) => p.categorySlug === category) : posts;
  const categoryName = category ? categories.find(([s]) => s === category)?.[1] : null;

  useEffect(() => {
    setLanguage(lang);
    document.documentElement.lang = lang === "es" ? "es-MX" : "en";
  }, [lang, setLanguage]);

  if (category && !categoryName) return <NotFound />;

  const path = category ? categoryUrl(lang, categoryName!) : `/${lang}/blog`;
  const other: Language = lang === "es" ? "en" : "es";

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={categoryName ? `${categoryName} | ${t.blogMetaTitle}` : t.blogMetaTitle}
        description={t.blogMetaDescription}
        path={path}
      />
      {!category && (
        <Helmet>
          <link rel="alternate" hrefLang="es-MX" href={`${SITE_URL}/es/blog`} />
          <link rel="alternate" hrefLang="en" href={`${SITE_URL}/en/blog`} />
          <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/en/blog`} />
        </Helmet>
      )}
      <Navbar language={lang} onLanguageChange={(l) => l !== lang && navigate(`/${other}/blog`)} />
      <ActivityHero
        title={categoryName || t.blogTitle}
        subtitle={t.blogSubtitle}
        backgroundImage={posts[0]?.coverImage.src || ""}
      />

      <section className="py-14 md:py-20 px-5 md:px-4 bg-[#f7f6f3]">
        <div className="max-w-[1280px] mx-auto">
          {categories.length > 1 && (
            <nav className="flex flex-wrap gap-2 mb-10" aria-label="Categories">
              <Link
                to={`/${lang}/blog`}
                className={`px-4 py-2 rounded-full font-inter text-[13px] border ${!category ? "bg-[#1d2839] text-white border-[#1d2839]" : "bg-white text-[#1d2839] border-[rgba(29,40,57,0.15)]"}`}
              >
                {t.all}
              </Link>
              {categories.map(([slug, name]) => (
                <Link
                  key={slug}
                  to={categoryUrl(lang, name)}
                  className={`px-4 py-2 rounded-full font-inter text-[13px] border ${category === slug ? "bg-[#1d2839] text-white border-[#1d2839]" : "bg-white text-[#1d2839] border-[rgba(29,40,57,0.15)]"}`}
                >
                  {name}
                </Link>
              ))}
            </nav>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {shown.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </section>

      <Footer language={lang} />
    </div>
  );
};

export default Blog;

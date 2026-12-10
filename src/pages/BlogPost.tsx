import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, ChevronRight, Clock, MessageCircle } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BlogCard } from "@/components/BlogCard";
import { Button } from "@/components/ui/button";
import { useLanguage, type Language } from "@/components/LanguageToggle";
import {
  allPosts,
  categoryUrl,
  findTranslation,
  formatDate,
  getPost,
  postJsonLd,
  postUrl,
  relatedPosts,
  SITE_URL,
  UI,
  WHATSAPP_DISPLAY,
} from "@/lib/blog";
import NotFound from "./NotFound";

const BlogPost = ({ lang }: { lang: Language }) => {
  const { slug = "" } = useParams();
  const { setLanguage } = useLanguage();
  const navigate = useNavigate();
  const post = getPost(lang, slug);

  useEffect(() => {
    setLanguage(lang);
    document.documentElement.lang = lang === "es" ? "es-MX" : "en";
  }, [lang, setLanguage]);

  if (!post) return <NotFound />;

  const t = UI[lang];
  const translation = findTranslation(allPosts, post);
  const related = relatedPosts(allPosts, post, 3);
  const es = post.lang === "es" ? post : translation;
  const en = post.lang === "en" ? post : translation;

  const switchLanguage = (l: Language) => {
    if (l === lang) return;
    navigate(translation ? postUrl(translation) : `/${l}/blog`);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={post.metaTitle}
        description={post.metaDescription}
        path={postUrl(post)}
        image={post.coverImage.src.startsWith("http") ? post.coverImage.src : `${SITE_URL}${post.coverImage.src}`}
        type="article"
        jsonLd={postJsonLd(post)}
      />
      <Helmet>
        {es && <link rel="alternate" hrefLang="es-MX" href={`${SITE_URL}${postUrl(es)}`} />}
        {en && <link rel="alternate" hrefLang="en" href={`${SITE_URL}${postUrl(en)}`} />}
        {(en || es) && <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${postUrl((en || es)!)}`} />}
        <meta property="article:published_time" content={post.datePublished} />
        <meta property="article:modified_time" content={post.dateModified} />
      </Helmet>
      <Navbar language={lang} onLanguageChange={switchLanguage} forceOpaque />

      <article className="pt-28 md:pt-32">
        <header className="max-w-[820px] mx-auto px-5 md:px-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 font-inter text-[12px] text-[#6b7280] mb-6">
            <Link to="/" className="hover:text-[#b8975a]">{t.home}</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to={`/${lang}/blog`} className="hover:text-[#b8975a]">{t.blog}</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to={categoryUrl(lang, post.category)} className="hover:text-[#b8975a]">{post.category}</Link>
          </nav>
          <h1 className="font-cormorant font-light text-[36px] md:text-[52px] leading-[1.1] text-[#1d2839] mb-5">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-inter text-[13px] text-[#6b7280] mb-8">
            <span>{t.by} {post.author}</span>
            <span>{t.updated}: {formatDate(post.dateModified, lang)}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {post.readingMinutes} {t.minRead}</span>
            {translation && (
              <Link to={postUrl(translation)} className="underline hover:text-[#b8975a]">{t.otherLang}</Link>
            )}
          </div>
        </header>

        <div className="max-w-[760px] mx-auto px-5 md:px-4 mb-10">
          <img
            src={post.coverImage.src}
            alt={post.coverImage.alt}
            width={1600}
            height={900}
            fetchPriority="high"
            className="w-full aspect-[3/2] object-cover object-center rounded-[12px] bg-[#eef0f3]"
          />
        </div>

        <div className="max-w-[760px] mx-auto px-5 md:px-4 pb-16">
          {post.tldr.length > 0 && (
            <aside className="rounded-[12px] bg-[#f7f6f3] border-l-4 border-[#b8975a] p-6 mb-10">
              <p className="font-inter font-semibold text-[13px] uppercase tracking-[0.12em] text-[#1d2839] mb-3">{t.tldr}</p>
              <ul className="list-disc pl-5 space-y-2 font-inter text-[15px] leading-[1.6] text-[#374151]">
                {post.tldr.map((item: string, i: number) => <li key={i}>{item}</li>)}
              </ul>
            </aside>
          )}

          <div className="blog-prose" dangerouslySetInnerHTML={{ __html: post.bodyHtml }} />

          {/* CTA */}
          <div className="mt-12 rounded-[12px] bg-[#1d2839] p-8 text-center">
            <p className="font-cormorant text-[26px] leading-snug text-white mb-6">{post.cta.text}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild className="bg-[#b8975a] hover:bg-[#a6864d] text-white">
                <Link to={post.cta.url}>{post.cta.button} <ArrowRight className="h-4 w-4 ml-1" /></Link>
              </Button>
              <Button asChild variant="outline" className="bg-transparent border-white/40 text-white hover:bg-white/10 hover:text-white">
                <a href={post.cta.whatsapp} target="_blank" rel="noopener">
                  <MessageCircle className="h-4 w-4 mr-1" /> {t.whatsapp} · {WHATSAPP_DISPLAY}
                </a>
              </Button>
            </div>
          </div>

          {/* FAQ — <details> keeps the answers in the HTML even when collapsed */}
          {post.faq.length > 0 && (
            <section className="mt-14">
              <h2 className="font-cormorant font-normal text-[32px] text-[#1d2839] mb-5">{t.faq}</h2>
              <div className="divide-y divide-[rgba(29,40,57,0.1)] border-y border-[rgba(29,40,57,0.1)]">
                {post.faq.map((f, i) => (
                  <details key={i} className="group py-4">
                    <summary className="cursor-pointer list-none flex justify-between gap-4 font-inter font-medium text-[16px] text-[#1d2839]">
                      <h3 className="font-inter font-medium text-[16px]">{f.q}</h3>
                      <span className="text-[#b8975a] transition-transform group-open:rotate-45 text-xl leading-none">+</span>
                    </summary>
                    <p className="mt-3 font-inter text-[15px] leading-[1.7] text-[#374151]">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {post.sources.length > 0 && (
            <section className="mt-12">
              <h2 className="font-inter font-semibold text-[13px] uppercase tracking-[0.12em] text-[#6b7280] mb-3">{t.sources}</h2>
              <ul className="space-y-1 font-inter text-[13px] text-[#6b7280]">
                {post.sources.map((s, i) => (
                  <li key={i}><a href={s.url} target="_blank" rel="noopener" className="underline hover:text-[#b8975a]">{s.title}</a></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>

      {related.length > 0 && (
        <section className="py-16 md:py-20 px-5 md:px-4 bg-[#f7f6f3]">
          <div className="max-w-[1280px] mx-auto">
            <h2 className="font-cormorant font-light text-[32px] md:text-[40px] text-[#1d2839] mb-10">{t.related}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => <BlogCard key={p.slug} post={p} />)}
            </div>
          </div>
        </section>
      )}

      <Footer language={lang} />
    </div>
  );
};

export default BlogPost;

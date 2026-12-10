import { Navigate, useParams } from "react-router-dom";
import { useLanguage } from "@/components/LanguageToggle";
import { allPosts, postUrl } from "@/lib/blog";

/** Old /blog and /blog/:slug URLs → /{lang}/blog(/:slug) */
const BlogLegacyRedirect = () => {
  const { slug } = useParams();
  const { language } = useLanguage();
  if (!slug) return <Navigate to={`/${language}/blog`} replace />;
  const post =
    allPosts.find((p) => p.slug === slug && p.lang === language) || allPosts.find((p) => p.slug === slug);
  return <Navigate to={post ? postUrl(post) : `/${language}/blog`} replace />;
};

export default BlogLegacyRedirect;

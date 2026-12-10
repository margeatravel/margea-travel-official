import { Link } from "react-router-dom";
import { ArrowRight, Clock } from "lucide-react";
import { formatDate, postUrl, UI, type BlogPost } from "@/lib/blog";

export function BlogCard({ post }: { post: BlogPost }) {
  const t = UI[post.lang];
  return (
    <Link
      to={postUrl(post)}
      className="group flex flex-col h-full bg-white rounded-[10px] overflow-hidden border border-[rgba(29,40,57,0.08)] transition-all duration-[250ms] ease-out hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(29,40,57,0.12)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#eef0f3]">
        <img
          src={post.coverImage.src}
          alt={post.coverImage.alt}
          loading="lazy"
          width={640}
          height={400}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 bg-white/90 text-[#1d2839] font-inter font-medium text-[11px] uppercase tracking-[0.12em] px-3 py-1 rounded-full">
          {post.category}
        </span>
      </div>
      <div className="flex flex-col flex-1 p-6">
        <div className="flex items-center gap-3 text-[12px] text-[#6b7280] font-inter mb-3">
          <span>{formatDate(post.dateModified, post.lang)}</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {post.readingMinutes} min
          </span>
        </div>
        <h3 className="font-cormorant font-normal text-[24px] leading-tight text-[#1d2839] mb-3">{post.title}</h3>
        <p className="font-inter text-[14px] leading-[1.6] text-[#4b5563] mb-5 flex-1">{post.excerpt}</p>
        <span className="flex items-center gap-1.5 font-inter font-medium text-[13px] text-[#1d2839] group-hover:text-[#b8975a] transition-colors duration-200">
          {t.readMore}
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

import { useMemo } from "react";
import { Navigate, useParams } from "react-router";

import { useSeo } from "@src/application/hooks/useSeo";
import { blogService } from "@src/application/services/blog-service";
import { seoService } from "@src/application/services/seo-service";
import { BlogArticle } from "@src/components/organisms/BlogArticle";
import { BlogGrid } from "@src/components/organisms/BlogGrid";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";

export const BlogPostPage = () => {
  const { slug = "" } = useParams();
  const post = blogService.findBySlug(slug);

  const seo = useMemo(() => (post ? seoService.blogPost(post) : seoService.page("blog")), [post]);
  useSeo(seo);

  if (!post) return <Navigate to="/blog" replace />;

  const related = blogService.list().filter((item) => item.slug !== post.slug);

  return (
    <SiteTemplate>
      <BlogArticle post={post} formattedDate={blogService.formatDate(post.publishedAt)} />
      {related.length > 0 && <BlogGrid posts={related} formatDate={blogService.formatDate} />}
    </SiteTemplate>
  );
};

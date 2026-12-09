import { useSeo } from "@src/application/hooks/useSeo";
import { seoService } from "@src/application/services/seo-service";
import { blogService } from "@src/application/services/blog-service";
import { BlogGrid } from "@src/components/organisms/BlogGrid";
import { PageIntro } from "@src/components/organisms/PageIntro";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";

const SEO = seoService.page("blog");

export const BlogPage = () => {
  useSeo(SEO);

  return (
    <SiteTemplate>
      <PageIntro
        label="Blog"
        title="Conhecimento para *escolher bem.*"
        text="Entenda os sistemas, conheça os materiais e saiba como cuidar das suas esquadrias. Acompanhe também as novidades da Perfect."
      />
      <BlogGrid posts={blogService.list()} formatDate={blogService.formatDate} />
    </SiteTemplate>
  );
};

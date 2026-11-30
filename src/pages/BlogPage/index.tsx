import { useDocumentTitle } from "@src/application/hooks/useDocumentTitle";
import { blogService } from "@src/application/services/blog-service";
import { BlogGrid } from "@src/components/organisms/BlogGrid";
import { PageIntro } from "@src/components/organisms/PageIntro";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";

export const BlogPage = () => {
  useDocumentTitle(
    "Blog · Perfect PVC",
    "Notícias, guias e novidades sobre esquadrias em PVC, vidros, acabamentos e a Perfect.",
  );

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

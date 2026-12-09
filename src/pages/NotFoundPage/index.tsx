import { useSeo } from "@src/application/hooks/useSeo";
import { seoService } from "@src/application/services/seo-service";
import { NotFoundHero } from "@src/components/organisms/NotFoundHero";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";

const SEO = seoService.notFound();

export const NotFoundPage = () => {
  useSeo(SEO);

  return (
    <SiteTemplate>
      <NotFoundHero />
    </SiteTemplate>
  );
};

import { useMemo } from "react";
import { useParams } from "react-router";

import { useSeo } from "@src/application/hooks/useSeo";
import { libraryPhoto } from "@src/application/services/library-photos";
import { productsService } from "@src/application/services/products-service";
import { seoService } from "@src/application/services/seo-service";
import { ClosingCta } from "@src/components/organisms/ClosingCta";
import { ProductHero } from "@src/components/organisms/ProductHero";
import { ProductSpecs } from "@src/components/organisms/ProductSpecs";
import { RelatedProducts } from "@src/components/organisms/RelatedProducts";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";
import { PRODUCTS_PATH, productPath } from "@src/lib/product-routes";
import { SITE, whatsappWith } from "@src/lib/site-config";

// Página própria de cada produto (/produtos/:slug), para link direto, compartilhamento e busca.
// Slug inexistente nem chega aqui: a rota manda para a 404.
export const ProdutoPage = () => {
  const { slug = "" } = useParams();
  const product = productsService.findBySlug(slug);
  const seo = useMemo(
    () => (product ? seoService.product(product) : seoService.notFound()),
    [product],
  );
  useSeo(seo);

  if (!product) return null;

  const quoteUrl = whatsappWith(
    `Olá! Tenho interesse no produto ${product.name} da Perfect e gostaria de um orçamento.`,
  );
  const photo = product.portrait ?? {
    src: product.photo,
    alt: product.photoAlt,
    width: 800,
    height: 600,
  };

  return (
    <SiteTemplate>
      <ProductHero
        name={product.name}
        categoryLabel={product.categories.map(productsService.categoryLabel).join(" e ")}
        summary={product.summary}
        highlights={product.highlights}
        opening={product.opening}
        photo={photo}
        backTo={PRODUCTS_PATH}
        quoteUrl={quoteUrl}
        catalogUrl={SITE.catalogUrl}
      />
      <ProductSpecs name={product.name} mockup={product.mockup} specs={product.specs} />
      <RelatedProducts
        title="Outros sistemas"
        products={productsService.related(product.slug)}
        linkFor={productPath}
        allTo={PRODUCTS_PATH}
      />
      <ClosingCta
        label="Orçamento"
        title="Seu conforto começa com *uma boa escolha.*"
        photo={libraryPhoto("fachada-anoitecer-piscina")}
        primary={{ label: "Solicitar orçamento", href: quoteUrl }}
        secondary={{ label: "Baixar catálogo", href: SITE.catalogUrl }}
      />
    </SiteTemplate>
  );
};

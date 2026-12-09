import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";

import { projectsService } from "@src/application/services/projects-service";
import { finishesService } from "@src/application/services/finishes-service";
import {
  productsService,
  type ProductFilterValue,
} from "@src/application/services/products-service";
import { libraryPhoto } from "@src/application/services/library-photos";
import { FinishConfigurator } from "@src/components/organisms/FinishConfigurator";
import { GlassTypes } from "@src/components/organisms/GlassTypes";
import { ProductCatalog } from "@src/components/organisms/ProductCatalog";
import { ProductDetail } from "@src/components/organisms/ProductDetail";
import { ProductsHero } from "@src/components/organisms/ProductsHero";
import { VerticalEngineering } from "@src/components/organisms/VerticalEngineering";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";
import { Dialog, DialogContent, DialogTitle } from "@src/components/ui/dialog";
import type { ProductType } from "@src/domain/types/product-type";
import { whatsappWith } from "@src/lib/site-config";
import { pauseScroll, resumeScroll } from "@src/lib/smooth-scroll";
import { useDocumentTitle } from "@src/application/hooks/useDocumentTitle";

const VERTICAL_CONTACT_URL = whatsappWith(
  "Olá! Sou de uma construtora e gostaria de falar sobre esquadrias para um projeto vertical.",
);

const PRODUCT_PARAM = "produto";

const toDetail = (product: ProductType) => ({
  ...product,
  categoryLabels: product.categories.map(productsService.categoryLabel),
});

export const ProdutosPage = () => {
  useDocumentTitle(
    "Produtos · Perfect",
    "Janelas e portas em PVC: oscilo-batente, correr, alçante, pivotante e mais, com perfis Kömmerling, vidros e acabamentos sob medida.",
  );
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState<ProductFilterValue>("todos");
  const [shownSlug, setShownSlug] = useState<string | null>(null);
  // O foco inicial vai para o próprio modal, para ele não rolar até o primeiro botão.
  const popupRef = useRef<HTMLDivElement>(null);

  const products = useMemo(() => productsService.filterByCategory(filter), [filter]);
  const selectedSlug = params.get(PRODUCT_PARAM);
  const isOpen = Boolean(selectedSlug && productsService.findBySlug(selectedSlug));
  // Mantém o último produto na tela enquanto o modal anima a saída.
  const shown = productsService.findBySlug(selectedSlug ?? shownSlug ?? "");

  useEffect(() => {
    if (selectedSlug) setShownSlug(selectedSlug);
  }, [selectedSlug]);

  useEffect(() => {
    if (!isOpen) return undefined;
    pauseScroll();
    return () => resumeScroll();
  }, [isOpen]);

  const openProduct = (slug: string) =>
    setParams({ [PRODUCT_PARAM]: slug }, { preventScrollReset: true });
  const closeProduct = () => setParams({}, { preventScrollReset: true });

  return (
    <SiteTemplate>
      <ProductsHero photo={projectsService.photo("cacador", "perfect-150")} />
      <ProductCatalog
        options={productsService.filterOptions()}
        filter={filter}
        onFilterChange={setFilter}
        products={products}
        onSelect={openProduct}
      />
      <FinishConfigurator finishes={finishesService.list()} others={finishesService.others()} />
      <GlassTypes />
      <VerticalEngineering
        photos={[libraryPhoto("torre-classica-fachada"), libraryPhoto("agencia-fachada-arcos")]}
        contactUrl={VERTICAL_CONTACT_URL}
      />
      <Dialog open={isOpen} onOpenChange={(open) => !open && closeProduct()}>
        <DialogContent
          ref={popupRef}
          initialFocus={popupRef}
          className="w-[min(1120px,calc(100%-2rem))] max-w-none gap-0 overflow-hidden rounded-[28px] bg-card p-0 shadow-[0_40px_120px_-20px_rgb(0_0_0_/_0.45)] ring-0 sm:max-w-none"
        >
          {shown && (
            <>
              <DialogTitle className="sr-only">{shown.name}</DialogTitle>
              <ProductDetail product={toDetail(shown)} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </SiteTemplate>
  );
};

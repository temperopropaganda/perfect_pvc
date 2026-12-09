import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { ProductCard, type ProductCardData } from "@src/components/molecules/ProductCard";

type RelatedProductsProps = {
  title: string;
  products: ProductCardData[];
  linkFor: (slug: string) => string;
  allTo: string;
};

export const RelatedProducts = ({ title, products, linkFor, allTo }: RelatedProductsProps) => (
  <section aria-labelledby="outros-produtos" className="bg-background py-(--spacing-section)">
    <div className="site-container flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="outros-produtos" className="text-title text-[clamp(2rem,3.6vw,3rem)]">
          {title}
        </h2>
        <Link
          to={allTo}
          className="group inline-flex items-center gap-2 text-sm font-medium text-blue-700"
        >
          <span className="link-line">Ver todos os produtos</span>
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-500 ease-glide group-hover:translate-x-1"
          />
        </Link>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} to={linkFor(product.slug)} className="h-full w-full" />
          </li>
        ))}
      </ul>
    </div>
  </section>
);

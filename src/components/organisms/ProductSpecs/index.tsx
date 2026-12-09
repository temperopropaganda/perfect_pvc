import { Reveal } from "@src/components/atoms/Reveal";
import { publicUrl } from "@src/lib/public-url";

type ProductSpecsProps = {
  name: string;
  mockup: string;
  specs: { label: string; value: string }[];
};

// Ficha técnica em <dl>: rótulo e valor ficam juntos no HTML, o que ajuda buscadores e IAs a citar.
export const ProductSpecs = ({ name, mockup, specs }: ProductSpecsProps) => (
  <section aria-labelledby="ficha-tecnica" className="bg-graphite-100 py-(--spacing-section)">
    <div className="site-container grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="flex flex-col gap-8 lg:col-span-5">
        <span className="text-label text-muted-foreground">Ficha técnica</span>
        <h2 id="ficha-tecnica" className="text-title text-[clamp(2.2rem,4vw,3.5rem)]">
          Dados técnicos do sistema {name}.
        </h2>
        <div className="flex aspect-[5/4] items-center justify-center rounded-3xl bg-card">
          <img
            src={publicUrl(mockup)}
            alt=""
            loading="lazy"
            className="h-[72%] w-auto max-w-[80%] object-contain"
          />
        </div>
      </div>

      <Reveal className="flex flex-col gap-6 lg:col-span-6 lg:col-start-7 lg:self-end">
        <dl className="flex flex-col border-t border-foreground/15">
          {specs.map((spec) => (
            <div
              key={spec.label}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-baseline gap-6 border-b border-foreground/15 py-6"
            >
              <dt className="text-sm text-muted-foreground">{spec.label}</dt>
              <dd className="font-display text-xl font-semibold leading-snug tracking-[-0.01em] md:text-2xl">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-muted-foreground">
          Valores de referência. A especificação final depende das dimensões e do vidro de cada
          projeto.
        </p>
      </Reveal>
    </div>
  </section>
);

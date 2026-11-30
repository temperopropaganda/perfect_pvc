import { Reveal } from "@src/components/atoms/Reveal";
import { RevealText } from "@src/components/atoms/RevealText";

// Página "Vidros" do catálogo Perfect 2026.
const GLASSES = [
  {
    name: "Vidro insulado",
    text: "Duas chapas separadas por uma câmara com gás argônio. A composição contribui para o conforto térmico e acústico.",
  },
  {
    name: "Vidro laminado",
    text: "Uma película entre as chapas mantém os fragmentos unidos em caso de quebra e contribui para a proteção contra raios UV.",
  },
  {
    name: "Vidro temperado",
    text: "Alta resistência mecânica para portas e vitrines sujeitas a impacto.",
  },
];

export const GlassTypes = () => (
  <section className="bg-background py-(--spacing-section)">
    <div className="site-container grid gap-14 md:grid-cols-12 md:gap-8">
      <div className="flex flex-col gap-6 md:col-span-4">
        <span className="text-label text-foreground/70">Vidros</span>
        <RevealText
          as="h2"
          text="O vidro também define *o conforto.*"
          className="text-title text-[clamp(2.4rem,4.6vw,4.5rem)]"
          emphasisClassName="text-graphite-400"
        />
        <p className="max-w-[34ch] text-[clamp(1.1rem,1.5vw,1.375rem)] leading-relaxed text-foreground/75">
          Avaliamos a exposição ao sol, os ruídos e o uso do ambiente para orientar a escolha do
          vidro.
        </p>
      </div>
      <ol className="flex flex-col md:col-span-7 md:col-start-6">
        {GLASSES.map((glass, index) => (
          <li key={glass.name} className="border-t border-border last:border-b">
            <Reveal
              delay={index * 0.08}
              className="grid gap-3 py-8 md:grid-cols-[1fr_1.4fr] md:gap-8 md:py-10"
            >
              <h3 className="font-display text-2xl font-medium tracking-[-0.02em]">{glass.name}</h3>
              <p className="text-[15px] leading-relaxed text-muted-foreground">{glass.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

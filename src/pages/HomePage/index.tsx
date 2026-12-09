import { libraryPhoto } from "@src/application/services/library-photos";
import { productsService } from "@src/application/services/products-service";
import { projectsService } from "@src/application/services/projects-service";
import { CertificationBand } from "@src/components/organisms/CertificationBand";
import { ClosingCta } from "@src/components/organisms/ClosingCta";
import { FeaturedProjects } from "@src/components/organisms/FeaturedProjects";
import { FunctionSeals } from "@src/components/organisms/FunctionSeals";
import { HomeHero } from "@src/components/organisms/HomeHero";
import { ManifestoSection } from "@src/components/organisms/ManifestoSection";
import { PrecisionSection } from "@src/components/organisms/PrecisionSection";
import { ShowcaseSection } from "@src/components/organisms/ShowcaseSection";
import { SplitCallout } from "@src/components/organisms/SplitCallout";
import { SystemsTrack } from "@src/components/organisms/SystemsTrack";
import { Testimonials } from "@src/components/organisms/Testimonials";
import { TiltTurnShowcase } from "@src/components/organisms/TiltTurnShowcase";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";
import { useDocumentTitle } from "@src/application/hooks/useDocumentTitle";
import { testimonialsService } from "@src/application/services/testimonials-service";
import { SHOWROOM_VISIT_URL, SITE } from "@src/lib/site-config";

const photo = projectsService.photo;

// Atributos do catálogo Perfect 2026, com redação alinhada ao brandbook.
const PRECISION_FACTS = [
  {
    title: "Tecnologia alemã",
    text: "Fabricamos com perfis Kömmerling, unindo tecnologia alemã e soluções sob medida para o seu projeto.",
    photo: libraryPhoto("perfil-cores"),
  },
  {
    title: "Cantos soldados por termofusão",
    text: "A união dos cantos por calor reforça a estrutura e contribui para a vedação da esquadria.",
    photo: libraryPhoto("perfil-canto"),
  },
  {
    title: "Múltiplas câmaras internas",
    text: "As câmaras do perfil ajudam a reduzir a troca de calor, favorecendo o conforto térmico dos ambientes.",
    photo: libraryPhoto("perfil-camaras"),
  },
  {
    title: "Proteção para o clima brasileiro",
    text: "Aditivos de proteção UV contribuem para preservar os perfis expostos à radiação solar.",
    photo: libraryPhoto("perfil-amadeirado"),
  },
];

// Cases do acordeão da Home: seis painéis cabem com folga na largura do desktop. As obras de 2026
// vêm primeiro, como pedido na revisão de 2026-11-23.
const FEATURED_SLUGS = [
  "pe-direito-duplo",
  "pedra-madeira",
  "piscina-coberta",
  "perfis-pretos",
  "grafite",
  "cacador",
];

export const HomePage = () => {
  useDocumentTitle(
    "Perfect · Esquadrias em PVC de alto padrão",
    "Portas e janelas em PVC com tecnologia alemã Kömmerling. Design sob medida, conforto térmico e acústico e atendimento técnico personalizado.",
  );

  const systems = productsService.listSystems().map((product) => ({
    slug: product.slug,
    name: product.name,
    summary: product.summary,
    photo: product.portrait ?? {
      src: product.photo,
      alt: product.photoAlt,
      width: 800,
      height: 600,
    },
  }));
  const featured = FEATURED_SLUGS.flatMap((slug) => projectsService.findBySlug(slug) ?? []);

  return (
    <SiteTemplate>
      <HomeHero photo={photo("cacador", "perfect-166")} />
      <ManifestoSection photo={photo("videira", "perfect-013")} />
      <ShowcaseSection
        word="Horizonte"
        photo={libraryPhoto("correr-jardim")}
        title="Abra espaço para a paisagem."
        text="Portas de correr integram a sala ao jardim e ampliam as possibilidades de uso dos ambientes."
      />
      <SystemsTrack items={systems} />
      <TiltTurnShowcase />
      <PrecisionSection
        label="Por trás do design"
        title="Precisão em cada detalhe."
        facts={PRECISION_FACTS}
      />
      <FunctionSeals />
      <CertificationBand />
      <FeaturedProjects items={featured} />
      <Testimonials items={testimonialsService.list()} />
      <SplitCallout
        label="Showroom"
        title="Experimente o conforto *Perfect.*"
        photo={libraryPhoto("showroom-marca")}
        variant="banner"
        actions={[
          { label: "Agende sua visita", href: SHOWROOM_VISIT_URL },
          { label: "Saiba mais", to: "/sobre" },
        ]}
      >
        <p>
          Conheça os sistemas de abertura e compare acabamentos em nosso showroom, em Arroio Trinta
          (SC). Nossa equipe orienta a escolha das esquadrias para o seu projeto.
        </p>
      </SplitCallout>
      <SplitCallout
        label="Para arquitetos"
        title="Liberdade para criar. *Apoio para especificar.*"
        tone="dark"
        variant="text"
        actions={[{ label: "Espaço do arquiteto", to: "/arquitetos" }]}
      />
      <ClosingCta
        label="Orçamento"
        title="Seu conforto começa com *uma boa escolha.*"
        photo={libraryPhoto("fachada-anoitecer-piscina")}
        primary={{ label: "Solicitar orçamento", href: SITE.whatsappUrl }}
        secondary={{ label: "Baixar catálogo", href: SITE.catalogUrl }}
      />
    </SiteTemplate>
  );
};

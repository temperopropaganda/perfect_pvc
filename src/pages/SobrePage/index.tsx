import { useSeo } from "@src/application/hooks/useSeo";
import { seoService } from "@src/application/services/seo-service";
import { libraryPhoto } from "@src/application/services/library-photos";
import { projectsService } from "@src/application/services/projects-service";
import { AboutHero } from "@src/components/organisms/AboutHero";
import { AnniversarySection } from "@src/components/organisms/AnniversarySection";
import { CertificationBand } from "@src/components/organisms/CertificationBand";
import { ClosingCta } from "@src/components/organisms/ClosingCta";
import { EditorialSplit } from "@src/components/organisms/EditorialSplit";
import { PillarsStatement } from "@src/components/organisms/PillarsStatement";
import { ProcessSteps } from "@src/components/organisms/ProcessSteps";
import { QualitySeals } from "@src/components/organisms/QualitySeals";
import { ShowcaseSection } from "@src/components/organisms/ShowcaseSection";
import { SplitCallout } from "@src/components/organisms/SplitCallout";
import { StoryFeature } from "@src/components/organisms/StoryFeature";
import { Timeline } from "@src/components/organisms/Timeline";
import { VideoFeature } from "@src/components/organisms/VideoFeature";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";
import { openQuote } from "@src/lib/quote-dialog";
import { INSTAGRAM_POSTS, SHOWROOM_VISIT_URL, SITE } from "@src/lib/site-config";

// Histórico e dados do catálogo Perfect 2026; voz e posicionamento alinhados ao brandbook.
const MILESTONES = [
  {
    year: "2011",
    text: "Primeiros estudos sobre a tecnologia do PVC, motivados pela reforma da casa dos fundadores.",
  },
  {
    year: "2016",
    text: "Fundação oficial da Perfect e início das operações em Arroio Trinta (SC).",
  },
  { year: "2018", text: "Inauguração da sede própria e modernização dos processos." },
  {
    year: "2024/26",
    text: "Expansão do parque fabril e implementação de novas linhas automatizadas.",
  },
];

const HIGHLIGHTS = [
  { value: "R$ 6 milhões", text: "investidos no novo parque fabril, com showroom exclusivo." },
  { value: "10 mil m²", text: "de terreno para atender grandes empreendimentos e residências." },
];

const STEPS = [
  {
    title: "Orçamento",
    text: "Analisamos seu projeto e indicamos os sistemas de abertura adequados a cada ambiente.",
  },
  {
    title: "Medição final",
    text: "Nossa equipe visita a obra para conferir os vãos com exatidão.",
  },
  {
    title: "Produção",
    text: "Produzimos as esquadrias sob medida em nossa fábrica, com processos automatizados.",
  },
  { title: "Agendamento", text: "Definimos a data ideal conforme o avanço da sua obra." },
  {
    title: "Instalação",
    text: "Nossa equipe realiza a montagem e os ajustes das esquadrias na obra.",
  },
  { title: "Entrega técnica", text: "Verificação de funcionamento e orientações de uso." },
];

const FOLLOW_UP = {
  title: "Acompanhamento da obra",
  text: "Mantemos contato com os responsáveis pela obra para alinhar medidas, etapas e instalação.",
};

const SEO = seoService.page("sobre");

export const SobrePage = () => {
  useSeo(SEO);

  return (
    <SiteTemplate>
      <AboutHero
        label="Sobre a Perfect"
        title="Especialistas em *cuidar do seu lar.*"
        text="Somos especialistas em portas e janelas de PVC. Combinamos tecnologia alemã, design e atendimento próximo para criar ambientes confortáveis e protegidos."
        meta={["Arroio Trinta (SC)", "Desde 2016", "Perfis Kömmerling"]}
        photo={{
          src: "/images/sobre/sobre-01.webp",
          width: 1920,
          height: 1282,
          alt: "Mulher atravessa grandes portas de vidro em PVC em direção ao jardim",
        }}
      />

      <StoryFeature
        index="01"
        label="Origem"
        title="Uma escolha pessoal. *Um propósito compartilhado.*"
        photo={libraryPhoto("fundadores-showroom")}
      >
        <p>
          Ao reformar a própria casa, Dionei e Shirlei buscaram esquadrias que unissem design e
          vedação eficiente. Essa necessidade revelou uma oportunidade no mercado regional e motivou
          a criação da Perfect.
        </p>
        <p>
          Os primeiros estudos começaram em 2011. Hoje, seguimos o propósito que deu origem à
          empresa: fabricar esquadrias que protegem, acolhem e valorizam a arquitetura. Oferecemos
          10 anos de garantia, reforçando nosso compromisso com quem escolhe a Perfect.
        </p>
      </StoryFeature>

      <Timeline
        title="Uma história construída *com precisão.*"
        milestones={MILESTONES}
        highlight={HIGHLIGHTS}
      />

      <ShowcaseSection
        word="Fábrica"
        photo={libraryPhoto("fabrica-aerea-catalogo")}
        title="Estrutura para novos projetos."
        text="Nosso parque fabril ocupa um terreno de 10 mil m² em Arroio Trinta (SC), com estrutura para projetos residenciais e corporativos."
      />

      <EditorialSplit
        title="Design refinado. *Qualidade em cada etapa.*"
        photos={[libraryPhoto("fabrica-corte-perfil"), libraryPhoto("fabrica-montagem")]}
      >
        <p>
          Trabalhamos exclusivamente com perfis Kömmerling e acompanhamos a qualidade em cada etapa
          de fabricação. A escolha dos materiais e o cuidado na montagem sustentam o desempenho das
          nossas esquadrias.
        </p>
      </EditorialSplit>

      <VideoFeature
        title="Conheça a Perfect *por dentro.*"
        poster={libraryPhoto("video-10-anos")}
        videoSrc="/videos/perfect-10-anos.mp4"
        fallbackUrl={INSTAGRAM_POSTS.institutional}
      />

      <PillarsStatement label="Pilares" words={["Segurança", "Compromisso", "Credibilidade"]} />

      <QualitySeals />

      <CertificationBand />

      <SplitCallout
        label="Showroom"
        title="Conheça as possibilidades *para o seu projeto.*"
        photo={libraryPhoto("showroom-interior")}
        variant="half"
        reverse
        actions={[
          { label: "Agende sua visita", href: SHOWROOM_VISIT_URL },
          { label: "Como chegar", href: SITE.mapsUrl },
        ]}
      >
        <p>
          Nosso showroom reúne sistemas de abertura, cores de perfis e opções de vidro. Você pode
          observar os detalhes e experimentar o funcionamento das esquadrias.
        </p>
        <p>
          Recebemos você em Arroio Trinta (SC), com atendimento técnico para esclarecer dúvidas e
          avaliar as necessidades da sua obra.
        </p>
      </SplitCallout>

      <AnniversarySection photo={libraryPhoto("placa-10-anos")} />

      <ProcessSteps
        label="Como trabalhamos"
        title="Cuidado em *cada etapa da obra.*"
        steps={STEPS}
        note={FOLLOW_UP}
      />

      <ClosingCta
        label="Fale com a Perfect"
        title="Conte com a Perfect *para o seu lar.*"
        photo={projectsService.photo("pe-direito-duplo", "quinta-casa-perfect-42")}
        primary={{
          label: "Solicitar orçamento",
          onClick: () => openQuote({ origin: "cta-final" }),
        }}
        secondary={{ label: "Baixar catálogo", href: SITE.catalogUrl }}
      />
    </SiteTemplate>
  );
};

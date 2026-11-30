import { libraryPhoto } from "@src/application/services/library-photos";
import { projectsService } from "@src/application/services/projects-service";
import type { BlogPostType } from "@src/domain/types/blog-post-type";

// Posts de exemplo baseados no catálogo Perfect 2026, com voz alinhada ao brandbook.
// A pauta definitiva do blog será produzida pela equipe de conteúdo.
const POSTS: BlogPostType[] = [
  {
    slug: "vidro-insulado-laminado-ou-temperado",
    title: "Vidro insulado, laminado ou temperado: qual escolher para sua janela?",
    excerpt:
      "A composição do vidro influencia o conforto e a segurança. Conheça as opções e os critérios que orientam a especificação.",
    category: "Guia de escolha",
    publishedAt: "2026-11-20",
    readingMinutes: 4,
    cover: projectsService.photo("pe-direito-duplo", "quinta-casa-perfect-15"),
    body: [
      "Perfil, vedação, ferragem e vidro trabalham em conjunto. Por isso, avaliamos o uso do ambiente, a exposição ao sol e os ruídos externos antes de indicar a composição do vidro.",
      "## Vidro insulado (duplo)",
      "A solução apresentada pela Perfect combina duas chapas separadas por uma câmara com gás argônio. Essa composição contribui para o isolamento térmico e acústico, conforme a especificação do conjunto.",
      "## Vidro laminado",
      "Uma película entre as chapas mantém os fragmentos unidos em caso de quebra. Ela também contribui para a proteção contra raios UV. A composição deve ser definida conforme a aplicação.",
      "## Vidro temperado",
      "O vidro temperado oferece resistência mecânica para aplicações como portas e vitrines. Sua indicação depende das dimensões, da posição e das necessidades de segurança de cada abertura.",
      "## Como decidir",
      "Cada abertura tem necessidades próprias. Nossa equipe orienta a escolha considerando conforto, segurança e características do projeto, para que vidro e esquadria funcionem como um conjunto.",
    ],
  },
  {
    slug: "pvc-sistema-construtivo-inteligente",
    title: "Como a estrutura da esquadria de PVC contribui para o conforto",
    excerpt:
      "Entenda a função das câmaras internas, dos cantos soldados e do reforço em aço nas esquadrias Perfect.",
    category: "Tecnologia",
    publishedAt: "2026-11-12",
    readingMinutes: 5,
    cover: libraryPhoto("perfil-camaras"),
    body: [
      "O acabamento é uma das escolhas de uma esquadria. Sua estrutura interna também merece atenção: câmaras, reforços e uniões contribuem para o desempenho e a durabilidade do conjunto.",
      "## Múltiplas câmaras internas",
      "As câmaras internas ajudam a reduzir a transferência de calor entre o exterior e o interior. Esse recurso contribui para manter os ambientes mais confortáveis.",
      "## Cantos soldados por termofusão",
      "A termofusão une os cantos dos perfis por meio de calor. Essa união reforça a estrutura e, junto às vedações, contribui para a proteção contra água e vento.",
      "## Estrutura em aço galvanizado",
      "Os reforços internos em aço galvanizado contribuem para a estabilidade dos perfis. O dimensionamento considera o sistema de abertura e as características de cada vão.",
      "## Manutenção e sustentabilidade",
      "Os perfis de PVC dispensam pintura e verniz e podem ser limpos com água e sabão neutro. A fórmula Greenline é livre de chumbo, o material é reciclável e os aditivos de proteção UV ajudam a preservar os perfis expostos ao sol.",
    ],
  },
  {
    slug: "perfect-10-anos",
    title: "Perfect, 10 anos de precisão, parceria e cuidado",
    excerpt:
      "Conheça a trajetória iniciada por Dionei e Shirlei e os investimentos que ampliaram nossa capacidade de atender novos projetos.",
    category: "Institucional",
    publishedAt: "2026-05-20",
    readingMinutes: 3,
    cover: { ...libraryPhoto("fabrica-aerea-sede") },
    body: [
      "Durante a reforma da própria casa, Dionei e Shirlei buscaram soluções que conciliassem design e vedação eficiente. A oportunidade identificada no mercado regional deu origem à Perfect.",
      "## Marcos da nossa trajetória",
      "Os primeiros estudos sobre o PVC começaram em 2011. Em 2016 a empresa foi fundada oficialmente em Arroio Trinta (SC), e em 2018 ganhou sede própria. Entre 2024 e 2026, o parque fabril foi ampliado com novas linhas automatizadas.",
      "## Uma fábrica feita para crescer",
      "Foram R$ 6 milhões investidos no novo parque fabril, em um terreno de 10 mil m², com showroom exclusivo para receber clientes, arquitetos e construtoras.",
      "## O que vem pela frente",
      "Seguimos investindo em capacidade produtiva e parceria técnica para atender residências e empreendimentos. Aos dez anos, mantemos o compromisso com o conforto, a proteção e a identidade de cada projeto.",
    ],
  },
];

export const blogService = {
  list: (): BlogPostType[] => [...POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),

  findBySlug: (slug: string): BlogPostType | undefined => POSTS.find((post) => post.slug === slug),

  formatDate: (iso: string): string =>
    new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
};

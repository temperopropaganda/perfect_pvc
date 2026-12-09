import type { BlogPostType } from "@src/domain/types/blog-post-type";
import type { PhotoType } from "@src/domain/types/photo-type";

// Capas em public/images/blog/<nome>-{800,1400,2400}.webp; origem em design/fotos/origem-2026-11.json.
// Largura e altura são as da versão -800.
const blogCover = (name: string, width: number, height: number, alt: string): PhotoType => ({
  src: `/images/blog/${name}`,
  width,
  height,
  alt,
});

// Matérias da equipe de conteúdo ("005.3_Blog Site/_INFORMAÇÃO", 2026-11), com o texto dos .docx.
// As datas de publicação são estimadas a partir do conteúdo e ainda precisam ser confirmadas.
const POSTS: BlogPostType[] = [
  {
    slug: "missao-tecnica-espanha",
    title:
      "Perfect realiza missão técnica na Espanha para acompanhar inovações no setor de esquadrias",
    excerpt:
      "Agenda incluiu visitas a indústrias, à unidade de extrusão da Kömmerling e a uma feira do setor.",
    category: "Indústria",
    publishedAt: "2026-11-24",
    readingMinutes: 1,
    cover: blogCover(
      "missao-tecnica-espanha",
      374,
      800,
      "Três visitantes em frente a um estande de feira do setor de esquadrias, em Madrid",
    ),
    body: [
      "Em novembro de 2026, o sócio-proprietário da Perfect, Dionei Brambila, esteve em Madrid, na Espanha, para cumprir uma agenda técnica voltada às inovações do mercado europeu de esquadrias em PVC.",
      "A programação teve início com a visita a uma indústria com produção totalmente automatizada de esquadrias, onde foram observados processos de fabricação, padronização e automação industrial.",
      "Dionei também visitou a unidade de extrusão de PVC da Kömmerling, fornecedora de sistemas de perfis utilizados pela Perfect desde o início de suas atividades.",
      "A agenda contemplou ainda dois dias de feira, com foco em lançamentos de perfis, novos sistemas de esquadrias e tecnologias destinadas à construção civil.",
      "Entre os objetivos da viagem esteve a identificação de soluções com potencial de aplicação no mercado brasileiro, tanto no desenvolvimento de produtos quanto no aprimoramento dos processos industriais da empresa.",
    ],
  },
  {
    slug: "perfect-de-perto-sesc-lages",
    title: "Obra do Sesc em Lages é destaque no primeiro episódio da série Perfect de Perto",
    excerpt:
      "Produção audiovisual acompanha obras em execução e apresenta os bastidores da atuação da fabricante de esquadrias.",
    category: "Audiovisual",
    publishedAt: "2026-10-15",
    readingMinutes: 1,
    cover: blogCover(
      "perfect-de-perto-sesc-lages",
      450,
      800,
      "Edifício em construção da obra do Sesc em Lages (SC), com o canteiro de obras em primeiro plano",
    ),
    body: [
      "A obra do Sesc, em Lages (SC), foi escolhida para o primeiro episódio de Perfect de Perto, série audiovisual desenvolvida pela fabricante catarinense de esquadrias em PVC.",
      "O episódio foi produzido a partir de registros realizados em setembro de 2026 pelo sócio-proprietário da empresa, Dionei Brambila, durante uma visita ao empreendimento na Serra Catarinense.",
      "A proposta da série é documentar obras em diferentes estágios de execução, apresentando as particularidades dos projetos e os processos que antecedem sua conclusão.",
      "Diferentemente de A Arte de Viver Perfect, produção voltada à apresentação de residências e seus ambientes, Perfect de Perto direciona o olhar para o canteiro de obras e para os aspectos envolvidos na execução dos projetos.",
      "O formato permite acompanhar a atuação da empresa em diferentes tipos de edificações, incluindo empreendimentos não residenciais, e conhecer os desafios relacionados à aplicação das esquadrias em cada obra.",
      "Os episódios integram os conteúdos disponibilizados nos canais digitais da Perfect.",
    ],
  },
  {
    slug: "expo-videira-2026",
    title: "Perfect apresenta soluções em esquadrias durante a Expo Videira 2026",
    excerpt:
      "Evento realizado entre 10 e 13 de setembro reuniu empresas e consumidores na Sociedade Esportiva e Recreativa BRF.",
    category: "Eventos",
    publishedAt: "2026-09-16",
    readingMinutes: 1,
    cover: blogCover(
      "expo-videira-2026",
      450,
      800,
      "Estande da Perfect na Expo Videira 2026, com portas, poltronas e balcão",
    ),
    body: [
      "A Perfect participou da Expo Videira 2026, realizada entre os dias 10 e 13 de setembro, na Sociedade Esportiva e Recreativa BRF, em Videira (SC).",
      "Durante os quatro dias de evento, a fabricante de esquadrias em PVC contou com um espaço destinado à apresentação de seus produtos e ao atendimento de visitantes interessados em soluções para construção e reforma.",
      "A participação teve como foco aproximar o público regional das tecnologias utilizadas pela empresa, apresentando diferentes possibilidades de aplicação das esquadrias e suas características de desempenho.",
      "Com sede industrial em Arroio Trinta, a Perfect mantém atuação comercial no Meio-Oeste catarinense, região onde iniciou suas atividades em 2016.",
      "A presença na Expo Videira integrou a agenda de participação da empresa em eventos do setor, que também contemplou a Expo Construir, em Fortaleza (CE), em parceria com seu representante regional, o Grupo Arte Piso.",
    ],
  },
  {
    slug: "expo-construir-fortaleza",
    title: "Perfect e Grupo Arte Piso apresentam soluções em PVC na Expo Construir, em Fortaleza",
    excerpt:
      "Participação conjunta aproxima a indústria catarinense dos profissionais da construção civil do mercado cearense.",
    category: "Eventos",
    publishedAt: "2026-08-20",
    readingMinutes: 1,
    cover: blogCover(
      "expo-construir-fortaleza",
      450,
      800,
      "Estande da Perfect e do Grupo Arte Piso no pavilhão da Expo Construir, em Fortaleza",
    ),
    body: [
      "A Perfect participou da Expo Construir, em Fortaleza (CE), em parceria com o Grupo Arte Piso, representante comercial da marca na região.",
      "Durante o evento, foram apresentadas soluções em esquadrias de PVC desenvolvidas com sistemas de perfis da alemã Kömmerling, com destaque para suas características de desempenho térmico e acústico.",
      "A participação possibilitou o contato direto com profissionais da construção civil e consumidores do mercado cearense, além da apresentação das possibilidades de aplicação dos produtos em diferentes projetos arquitetônicos.",
      "A iniciativa integra a atuação comercial da Perfect no Nordeste brasileiro por meio de sua rede de representantes.",
    ],
  },
  {
    slug: "ampliacao-unidade-industrial",
    title: "Perfect apresenta projeto de ampliação de sua unidade industrial em Santa Catarina",
    excerpt:
      "Investimento em infraestrutura integra os planos de crescimento da fabricante de esquadrias em PVC para os próximos anos.",
    category: "Indústria",
    publishedAt: "2026-07-15",
    readingMinutes: 1,
    cover: blogCover(
      "ampliacao-unidade-industrial",
      600,
      800,
      "Fachada da unidade industrial da Perfect em Arroio Trinta (SC), em faixas azuis e amarela",
    ),
    body: [
      "No ano em que completou uma década de atuação, em 2026, a Perfect apresentou seu projeto de ampliação da estrutura industrial, localizada no município de Arroio Trinta, no Meio-Oeste catarinense.",
      "A iniciativa faz parte do planejamento de crescimento da empresa e está relacionada à necessidade de adequar sua infraestrutura à evolução das demandas do mercado de esquadrias em PVC.",
      "O projeto considera a ampliação dos espaços industriais e o aprimoramento das condições operacionais necessárias à fabricação de portas, janelas e sistemas de esquadrias destinados a diferentes aplicações arquitetônicas.",
      "A expansão acompanha a trajetória da fabricante, que, desde sua fundação em 2016, trabalha com sistemas de perfis da alemã Kömmerling e atende ao mercado brasileiro por meio de uma rede de representantes comerciais.",
      "O investimento em infraestrutura integra o planejamento da Perfect para sua segunda década de atuação, que tem entre suas perspectivas o fortalecimento da operação industrial e a expansão da presença comercial da marca.",
    ],
  },
  {
    slug: "serie-arte-de-viver-perfect",
    title:
      "Perfect lança série audiovisual que apresenta projetos arquitetônicos em Santa Catarina",
    excerpt:
      "Produção reúne registros de residências em Arroio Trinta, Joaçaba e Lages, destacando diferentes aplicações das esquadrias em PVC.",
    category: "Audiovisual",
    publishedAt: "2026-06-10",
    readingMinutes: 2,
    cover: blogCover(
      "serie-arte-de-viver-perfect",
      534,
      800,
      "Escada com guarda-corpo preto e plantas, iluminada pela luz natural de uma grande abertura",
    ),
    body: [
      "Em 2026, a Perfect lançou a série audiovisual A Arte de Viver Perfect, dedicada à apresentação de projetos residenciais que utilizam as esquadrias fabricadas pela empresa.",
      "A produção percorre diferentes municípios catarinenses e apresenta soluções adotadas em obras de alto padrão, explorando aspectos como integração de ambientes, iluminação natural, grandes vãos e aproveitamento da paisagem.",
      "O primeiro episódio apresenta uma residência em Arroio Trinta (SC), com destaque para a porta de entrada, as grandes aberturas e a integração das áreas de convivência e lazer.",
      "O segundo e o terceiro capítulos apresentam projetos em Joaçaba (SC). Entre os elementos registrados estão ambientes integrados e áreas de lazer com piscina, nas quais as grandes aberturas favorecem a conexão entre os espaços internos e externos.",
      "Já o quarto episódio apresenta uma residência em Lages (SC), cuja proposta arquitetônica valoriza a relação com a paisagem por meio de amplas aberturas e do aproveitamento da iluminação natural.",
      "Disponibilizada nos canais digitais da Perfect, a série permite que arquitetos, profissionais da construção civil e consumidores conheçam diferentes possibilidades de aplicação das esquadrias em projetos residenciais.",
    ],
  },
  {
    slug: "showroom-quatro-estacoes",
    title: "Perfect inaugura showroom com conceito inspirado nas quatro estações do ano",
    excerpt:
      "Projeto arquitetônico integra diferentes ambientes para apresentar as aplicações das esquadrias em PVC.",
    category: "Institucional",
    publishedAt: "2026-05-20",
    readingMinutes: 1,
    cover: blogCover(
      "showroom-quatro-estacoes",
      533,
      800,
      "Sala do showroom da Perfect com forro amadeirado, lareira e poltronas verdes",
    ),
    body: [
      "A Perfect inaugurou, durante as comemorações de seus 10 anos de fundação, um novo showroom em sua sede, no município de Arroio Trinta (SC).",
      "O projeto arquitetônico foi desenvolvido a partir do conceito das quatro estações do ano, que orientou a setorização dos ambientes, a escolha das texturas e a composição dos espaços.",
      "A estrutura foi planejada para apresentar diferentes aplicações das esquadrias em PVC, permitindo que visitantes conheçam características dos produtos, possibilidades de acabamento e sistemas de abertura.",
      "O showroom também foi concebido para atender arquitetos, especificadores, representantes comerciais e clientes em processo de construção ou reforma.",
      "A inauguração integrou a programação comemorativa da primeira década da empresa, que reuniu colaboradores, clientes e parceiros comerciais na sede da indústria catarinense.",
    ],
  },
  {
    slug: "perfect-10-anos",
    title: "Perfect comemora 10 anos de fundação com evento em Arroio Trinta",
    excerpt:
      "Celebração reuniu colaboradores e parceiros comerciais, contou com atrações nacionais e marcou a inauguração do showroom reformulado da empresa.",
    category: "Institucional",
    publishedAt: "2026-05-14",
    readingMinutes: 2,
    cover: blogCover(
      "perfect-10-anos",
      533,
      800,
      "Placa comemorativa dos 10 anos da Perfect, em metal escovado, segurada por duas mãos",
    ),
    body: [
      "Em maio de 2026, a Perfect celebrou 10 anos de atuação no mercado de esquadrias em PVC. Para marcar a data, a empresa promoveu um evento em sua sede, em Arroio Trinta (SC), reunindo pessoas que participaram da construção de sua trajetória.",
      "Fundada em 2016 por Dionei e Shirlei Brambila, a indústria surgiu a partir de uma necessidade dos próprios fundadores, que buscavam soluções para proporcionar maior conforto térmico e acústico à sua residência.",
      "Ao longo da primeira década, a empresa investiu na evolução de seus processos produtivos, na parceria tecnológica com a alemã Kömmerling e na ampliação de sua atuação comercial.",
      "A programação comemorativa contou com apresentações do humorista Badin, O Colono, e do cantor Dino Fonseca, além da inauguração do showroom reformulado da marca, desenvolvido a partir de um conceito arquitetônico inspirado nas quatro estações do ano.",
      "A celebração também foi destaque em uma reportagem da NDTV, que abordou a trajetória da indústria catarinense e os investimentos realizados pela empresa.",
      "Ao completar sua primeira década, a Perfect iniciou um novo ciclo de desenvolvimento, com projetos de expansão industrial e perspectivas de crescimento no mercado nacional.",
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

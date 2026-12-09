import type {
  AUDIENCE,
  BRAND_KNOWLEDGE,
  COMPANY_STATUS,
  CURRENT_SEGMENT,
  MARKET_TIME,
  SEGMENT_EXPERIENCE,
  START_TIMELINE,
  STOREFRONT,
  TEAM_STATUS,
} from "@src/domain/rules/reseller-lead-schema";
import type { FormOptionType, FormSectionType } from "@src/domain/types/form-section-type";
import type {
  ResellerLeadDraftType,
  ResellerLeadReceiptType,
  ResellerLeadType,
} from "@src/domain/types/reseller-lead-type";

type LeadField = keyof ResellerLeadDraftType & string;

// Record tipado pela lista do schema: se uma resposta entrar ou sair de lá, o texto aqui acusa.
type Labels<T extends readonly string[]> = Record<T[number], string>;

const toOptions = <T extends string>(labels: Record<T, string>): FormOptionType[] =>
  Object.entries<string>(labels).map(([value, label]) => ({ value, label }));

const COMPANY_STATUS_LABELS: Labels<typeof COMPANY_STATUS> = {
  constituida: "Sim, com CNPJ ativo.",
  "nao-constituida": "Ainda não.",
};

const SEGMENT_EXPERIENCE_LABELS: Labels<typeof SEGMENT_EXPERIENCE> = {
  pvc: "Sim, com esquadrias em PVC.",
  aluminio: "Sim, com esquadrias em alumínio.",
  "outros-materiais": "Sim, com esquadrias em outros materiais.",
  diversos: "Sim, com diferentes tipos de esquadrias.",
  "construcao-civil": "Não, mas atuo no segmento da construção civil.",
  ingressar: "Não, desejo ingressar no segmento.",
};

const CURRENT_SEGMENT_LABELS: Labels<typeof CURRENT_SEGMENT> = {
  "comercio-esquadrias": "Comércio de esquadrias.",
  "industria-esquadrias": "Indústria de esquadrias.",
  vidracaria: "Vidraçaria.",
  "materiais-construcao": "Comércio de materiais de construção.",
  "arquitetura-engenharia": "Arquitetura e engenharia.",
  "construcao-incorporacao": "Construção civil e incorporação.",
  "representacao-comercial": "Representação comercial.",
  outros: "Outros.",
  "sem-empresa": "Ainda não possuo empresa em operação.",
};

const MARKET_TIME_LABELS: Labels<typeof MARKET_TIME> = {
  "menos-1-ano": "Menos de 1 ano.",
  "1-3-anos": "De 1 a 3 anos.",
  "3-5-anos": "De 3 a 5 anos.",
  "5-10-anos": "De 5 a 10 anos.",
  "mais-10-anos": "Mais de 10 anos.",
  iniciando: "Estou iniciando uma nova operação.",
};

const BRAND_KNOWLEDGE_LABELS: Labels<typeof BRAND_KNOWLEDGE> = {
  "ambos-trabalhou": "Conheço ambos e já trabalhei com seus produtos.",
  "ambos-nunca-trabalhou": "Conheço ambos, mas nunca trabalhei com seus produtos.",
  "so-perfect": "Conheço apenas a Perfect.",
  "so-kommerling": "Conheço apenas a Kömmerling.",
  "nao-conhece": "Ainda não conheço, mas tenho interesse.",
};

const STOREFRONT_LABELS: Labels<typeof STOREFRONT> = {
  "loja-com-showroom": "Sim, possuo loja com showroom.",
  "loja-sem-showroom": "Sim, possuo loja sem showroom.",
  "em-estruturacao": "Possuo espaço comercial em estruturação.",
  "pretende-investir": "Não possuo, mas pretendo investir.",
  "nao-possui": "Não possuo.",
};

const SALES_TEAM_LABELS: Labels<typeof TEAM_STATUS> = {
  propria: "Sim, equipe própria.",
  terceirizada: "Sim, profissionais terceirizados.",
  "pretende-estruturar": "Ainda não, mas pretendo estruturar.",
  "nao-possui": "Não possuo.",
};

const INSTALLATION_TEAM_LABELS: Labels<typeof TEAM_STATUS> = {
  ...SALES_TEAM_LABELS,
  terceirizada: "Sim, equipe terceirizada.",
};

const AUDIENCE_LABELS: Labels<typeof AUDIENCE> = {
  "residencial-medio": "Clientes residenciais de médio padrão.",
  "residencial-alto": "Clientes residenciais de alto padrão.",
  "arquitetos-engenheiros": "Arquitetos e engenheiros.",
  "construtoras-incorporadoras": "Construtoras e incorporadoras.",
  "comercial-corporativo": "Empreendimentos comerciais e corporativos.",
  outros: "Outros.",
};

const START_TIMELINE_LABELS: Labels<typeof START_TIMELINE> = {
  imediato: "Imediatamente.",
  "ate-3-meses": "Em até 3 meses.",
  "3-6-meses": "De 3 a 6 meses.",
  "6-12-meses": "De 6 a 12 meses.",
  avaliando: "Ainda estou avaliando as possibilidades.",
};

const SECTIONS: FormSectionType<LeadField>[] = [
  {
    id: "empresa",
    title: "Empresa",
    fields: [
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "companyStatus",
        label: "Sua empresa já está constituída?",
        required: true,
        options: toOptions(COMPANY_STATUS_LABELS),
        wide: true,
      },
      {
        kind: "text",
        name: "companyName",
        label: "Nome da empresa",
        required: true,
        autoComplete: "organization",
        visibleWhen: { field: "companyStatus", equals: "constituida" },
      },
      {
        kind: "cnpj",
        name: "cnpj",
        label: "CNPJ",
        required: true,
        placeholder: "00.000.000/0000-00",
        visibleWhen: { field: "companyStatus", equals: "constituida" },
      },
      {
        kind: "text",
        name: "website",
        label: "Site e/ou Instagram da empresa",
        required: false,
        placeholder: "www.suaempresa.com.br ou @suaempresa",
        wide: true,
      },
    ],
  },
  {
    id: "responsavel",
    title: "Responsável",
    fields: [
      {
        kind: "text",
        name: "contactName",
        label: "Nome do responsável",
        required: true,
        autoComplete: "name",
      },
      {
        kind: "text",
        name: "role",
        label: "Cargo ou função na empresa",
        required: false,
        autoComplete: "organization-title",
      },
      {
        kind: "email",
        name: "email",
        label: "E-mail comercial",
        required: true,
        autoComplete: "email",
      },
      {
        kind: "tel",
        name: "whatsapp",
        label: "WhatsApp com DDD",
        required: true,
        autoComplete: "tel-national",
        placeholder: "(00) 00000-0000",
      },
    ],
  },
  {
    id: "regiao",
    title: "Região de atuação",
    fields: [
      {
        kind: "select",
        name: "state",
        label: "Estado",
        required: true,
        placeholder: "Selecione o estado",
        // Preenchido com a lista do IBGE pela página.
        options: [],
      },
      {
        kind: "select",
        name: "city",
        label: "Cidade",
        required: true,
        placeholder: "Selecione a cidade",
        options: [],
      },
      {
        kind: "text",
        name: "region",
        label: "Praça ou região em que deseja atuar",
        required: true,
        placeholder: "Ex.: Grande Florianópolis e litoral norte de SC",
        wide: true,
      },
    ],
  },
  {
    id: "experiencia",
    title: "Experiência no mercado",
    fields: [
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "segmentExperience",
        label: "Já atua no segmento de esquadrias?",
        required: true,
        options: toOptions(SEGMENT_EXPERIENCE_LABELS),
        wide: true,
      },
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "currentSegment",
        label: "Qual é o seu segmento de atuação atual?",
        required: true,
        options: toOptions(CURRENT_SEGMENT_LABELS),
        wide: true,
      },
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "marketTime",
        label: "Há quanto tempo atua no mercado?",
        required: true,
        options: toOptions(MARKET_TIME_LABELS),
        wide: true,
      },
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "brandKnowledge",
        label: "Conhece as esquadrias Perfect e os perfis Kömmerling?",
        required: true,
        options: toOptions(BRAND_KNOWLEDGE_LABELS),
        wide: true,
      },
    ],
  },
  {
    id: "estrutura",
    title: "Estrutura",
    fields: [
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "storefront",
        label: "Possui loja física ou showroom?",
        required: true,
        options: toOptions(STOREFRONT_LABELS),
        wide: true,
      },
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "salesTeam",
        label: "Possui equipe comercial?",
        required: true,
        options: toOptions(SALES_TEAM_LABELS),
        wide: true,
      },
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "installationTeam",
        label: "Possui equipe de instalação?",
        required: true,
        options: toOptions(INSTALLATION_TEAM_LABELS),
        wide: true,
      },
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "audience",
        label: "Qual é o perfil de público que sua empresa atende ou pretende atender?",
        required: true,
        options: toOptions(AUDIENCE_LABELS),
        wide: true,
      },
    ],
  },
  {
    id: "parceria",
    title: "Parceria",
    fields: [
      {
        kind: "select",
        placeholder: "Selecione uma opção",
        name: "startTimeline",
        label: "Qual é o seu prazo estimado para iniciar a parceria?",
        required: true,
        options: toOptions(START_TIMELINE_LABELS),
        wide: true,
      },
      {
        kind: "textarea",
        name: "message",
        label: "Conte-nos um pouco mais sobre sua empresa e seu interesse em representar a Perfect",
        required: false,
        wide: true,
      },
    ],
  },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const protocolFor = (date: Date) => {
  const day = date.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `REV-${day}-${suffix}`;
};

export const resellerLeadService = {
  sections: () => SECTIONS,

  // Envio simulado: no protótipo o cadastro não sai do navegador. A integração com o CRM ou o
  // e-mail comercial da Perfect substitui este corpo na versão de produção.
  submit: async (lead: ResellerLeadType): Promise<ResellerLeadReceiptType> => {
    await wait(1200);
    const now = new Date();
    if (import.meta.env.DEV) console.info("[reseller-lead] envio simulado", lead);
    return { protocol: protocolFor(now), receivedAt: now.toISOString() };
  },
};

import { FormProvider } from "react-hook-form";

import { useArchitectSignupForm } from "@src/application/hooks/useArchitectSignupForm";
import { useSeo } from "@src/application/hooks/useSeo";
import { seoService } from "@src/application/services/seo-service";
import { libraryPhoto } from "@src/application/services/library-photos";
import { AboutHero } from "@src/components/organisms/AboutHero";
import {
  ARCHITECT_SIGNUP_ID,
  ArchitectSignupSection,
} from "@src/components/organisms/ArchitectSignupSection";
import { FunctionSeals } from "@src/components/organisms/FunctionSeals";
import { SplitCallout } from "@src/components/organisms/SplitCallout";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";
import { SITE, whatsappWith } from "@src/lib/site-config";

// Redação orientada pelo território de parceria técnica do brandbook.
const ENGINEERING_URL = whatsappWith(
  "Olá! Sou arquiteto(a) e gostaria de falar com a engenharia da Perfect sobre um projeto.",
);

const SEO = seoService.page("arquitetos");

export const ArquitetosPage = () => {
  useSeo(SEO);

  const signup = useArchitectSignupForm();

  return (
    <SiteTemplate>
      <AboutHero
        label="Para arquitetos"
        title="Sua visão com *respaldo técnico.*"
        text="Trabalhamos com seu escritório para conciliar intenção estética, conforto e desempenho. Oferecemos apoio técnico e opções de personalização para cada projeto."
        meta={["Kit de amostras", "Suporte técnico", "Visita ao showroom"]}
        photo={libraryPhoto("jantar-vista-panoramica")}
        blur={2}
        action={{ label: "Cadastre-se no Espaço do Arquiteto", to: `#${ARCHITECT_SIGNUP_ID}` }}
      />

      <SplitCallout
        label="Parceria técnica"
        title="Decisões de projeto *bem fundamentadas.*"
        variant="text"
        actions={[
          { label: "Falar com a engenharia", href: ENGINEERING_URL },
          { label: "Baixar catálogo", href: SITE.catalogUrl },
        ]}
      >
        <p>
          Apoiamos a definição dos sistemas de abertura, dos vidros e dos acabamentos. Nossa equipe
          trabalha com os responsáveis pelo projeto e pela obra para compatibilizar medidas e
          detalhes de instalação.
        </p>
        <p>
          Com perfis Kömmerling e fabricação sob medida, oferecemos soluções que respeitam a
          linguagem arquitetônica e as necessidades de uso de cada ambiente.
        </p>
      </SplitCallout>

      <FormProvider {...signup.form}>
        <ArchitectSignupSection
          fields={signup.fields}
          onSubmit={signup.onSubmit}
          receipt={signup.receipt}
          failed={signup.failed}
          onRestart={signup.restart}
          contactUrl={ENGINEERING_URL}
        />
      </FormProvider>

      <FunctionSeals />
    </SiteTemplate>
  );
};

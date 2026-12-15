import { useDocumentTitle } from "@src/application/hooks/useDocumentTitle";
import { professionOptions } from "@src/application/services/professions-service";
import { libraryPhoto } from "@src/application/services/library-photos";
import { AboutHero } from "@src/components/organisms/AboutHero";
import { ArchitectSignupForm } from "@src/components/organisms/ArchitectSignupForm";
import { FunctionSeals } from "@src/components/organisms/FunctionSeals";
import { SplitCallout } from "@src/components/organisms/SplitCallout";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";
import { SITE, whatsappWith } from "@src/lib/site-config";

// Redação orientada pelo território de parceria técnica do brandbook.
const ENGINEERING_URL = whatsappWith(
  "Olá! Sou arquiteto(a) e gostaria de falar com a engenharia da Perfect sobre um projeto.",
);

export const ArquitetosPage = () => {
  useDocumentTitle(
    "Para arquitetos · Perfect PVC",
    "Cadastro no Espaço do Arquiteto, suporte da engenharia e especificação de esquadrias em PVC Perfect.",
  );

  return (
    <SiteTemplate>
      <AboutHero
        title="Sua visão com *respaldo técnico.*"
        text="Trabalhamos com seu escritório para conciliar intenção estética, conforto e desempenho. Oferecemos apoio técnico e opções de personalização para cada projeto."
        wideText
        photo={libraryPhoto("jantar-vista-panoramica")}
        blur={2}
      />

      <SplitCallout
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

      <ArchitectSignupForm professions={professionOptions()} />

      <FunctionSeals />
    </SiteTemplate>
  );
};

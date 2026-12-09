import { useDocumentTitle } from "@src/application/hooks/useDocumentTitle";
import { dealersService } from "@src/application/services/dealers-service";
import { libraryPhoto } from "@src/application/services/library-photos";
import { ClosingCta } from "@src/components/organisms/ClosingCta";
import { DealerDirectory } from "@src/components/organisms/DealerDirectory";
import { PageIntro } from "@src/components/organisms/PageIntro";
import { SplitCallout } from "@src/components/organisms/SplitCallout";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";
import { SHOWROOM_VISIT_URL, SITE } from "@src/lib/site-config";

export const OndeComprarPage = () => {
  useDocumentTitle(
    "Onde comprar · Perfect",
    "Fábrica em Arroio Trinta (SC) e lojas parceiras Perfect em diversos estados do Brasil.",
  );

  const dealers = dealersService.list();
  const states = dealersService.states();

  return (
    <SiteTemplate>
      <PageIntro
        label="Onde comprar"
        title="Encontre a Perfect *perto de você.*"
        text="Nossa rede de parceiros oferece atendimento para quem busca esquadrias sob medida. Consulte as lojas da sua região ou converse diretamente com nossa equipe."
        meta={[
          `${dealers.length} lojas parceiras`,
          `${states.length} estados`,
          "Fábrica em Arroio Trinta (SC)",
        ]}
      />

      <SplitCallout
        label="Fábrica e showroom"
        title="Atendimento direto *com a Perfect.*"
        photo={libraryPhoto("fabrica-aerea-sede")}
        variant="backdrop"
        actions={[
          { label: "Falar no WhatsApp", href: SITE.whatsappUrl },
          { label: "Agendar visita ao showroom", href: SHOWROOM_VISIT_URL },
        ]}
      >
        <address className="flex flex-col gap-1 not-italic">
          {SITE.addressLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
          <span>Saída para Treze Tílias</span>
        </address>
        <p>
          {SITE.whatsappLabel} · {SITE.email}
        </p>
      </SplitCallout>

      <DealerDirectory groups={dealersService.groupedByRegion()} />

      <ClosingCta
        label="Seja um revendedor"
        title="Faça parte da *nossa rede de parceiros.*"
        photo={libraryPhoto("fabrica-aerea-logo")}
        primary={{ label: "Quero revender Perfect", to: "/seja-revendedor" }}
        secondary={{ label: "Baixar catálogo", href: SITE.catalogUrl }}
      />
    </SiteTemplate>
  );
};

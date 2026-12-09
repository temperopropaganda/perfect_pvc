import { FormProvider } from "react-hook-form";

import { useSeo } from "@src/application/hooks/useSeo";
import { useResellerLeadForm } from "@src/application/hooks/useResellerLeadForm";
import { seoService } from "@src/application/services/seo-service";
import type { LocalitiesGatewayType } from "@src/domain/types/locality-type";
import { ResellerLeadForm } from "@src/components/organisms/ResellerLeadForm";
import { SiteTemplate } from "@src/components/templates/SiteTemplate";
import { whatsappWith } from "@src/lib/site-config";

const COMMERCIAL_URL = whatsappWith(
  "Olá! Tenho interesse em revender as esquadrias Perfect e gostaria de falar com a equipe comercial.",
);

const SEO = seoService.page("sejaRevendedor");

type SejaRevendedorPageProps = {
  // Injetado pelo App: a página não importa a camada de infraestrutura.
  localities: LocalitiesGatewayType;
};

export const SejaRevendedorPage = ({ localities }: SejaRevendedorPageProps) => {
  useSeo(SEO);

  const lead = useResellerLeadForm(localities);

  return (
    <SiteTemplate>
      <FormProvider {...lead.form}>
        <ResellerLeadForm
          sections={lead.sections}
          dynamicOptions={lead.localityOptions}
          onSubmit={lead.onSubmit}
          receipt={lead.receipt}
          failed={lead.failed}
          onRestart={lead.restart}
          contactUrl={COMMERCIAL_URL}
        />
      </FormProvider>
    </SiteTemplate>
  );
};

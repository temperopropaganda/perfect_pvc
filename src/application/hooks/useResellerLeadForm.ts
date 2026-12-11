import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";

import { useBrazilLocalities } from "@src/application/hooks/useBrazilLocalities";
import { analyticsService } from "@src/application/services/analytics-service";
import { resellerLeadService } from "@src/application/services/reseller-lead-service";
import { resellerLeadSchema } from "@src/domain/rules/reseller-lead-schema";
import type { LocalitiesGatewayType } from "@src/domain/types/locality-type";
import type {
  ResellerLeadDraftType,
  ResellerLeadReceiptType,
  ResellerLeadType,
} from "@src/domain/types/reseller-lead-type";

const DEFAULT_VALUES: Partial<ResellerLeadDraftType> = {
  companyName: "",
  cnpj: "",
  contactName: "",
  role: "",
  email: "",
  whatsapp: "",
  website: "",
  city: "",
  region: "",
  message: "",
};

export const useResellerLeadForm = (localities: LocalitiesGatewayType) => {
  const form = useForm<ResellerLeadDraftType, unknown, ResellerLeadType>({
    resolver: zodResolver(resellerLeadSchema),
    defaultValues: DEFAULT_VALUES,
    // Valida no envio e, depois do primeiro erro, a cada alteração do campo.
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldUnregister: false,
    // O foco automático segue a ordem de registro dos campos, que não é a da tela.
    shouldFocusError: false,
  });
  const [receipt, setReceipt] = useState<ResellerLeadReceiptType>();
  const [failed, setFailed] = useState(false);

  const state = useWatch({ control: form.control, name: "state" });
  const places = useBrazilLocalities(localities, state || undefined);

  // Trocar de estado invalida a cidade escolhida antes.
  const previousState = useRef(state);
  useEffect(() => {
    if (previousState.current === state) return;
    previousState.current = state;
    form.setValue("city", "", { shouldValidate: form.formState.isSubmitted });
  }, [state, form]);

  const sections = resellerLeadService.sections();
  const fieldOrder = [
    ...sections.flatMap((section) => section.fields.map((field) => field.name)),
    "consent" as const,
  ];

  const focusFirstError = (errors: FieldErrors<ResellerLeadDraftType>) => {
    const first = fieldOrder.find((name) => name in errors);
    if (first) form.setFocus(first, { shouldSelect: false });
  };

  const onSubmit = form.handleSubmit(async (lead) => {
    setFailed(false);
    try {
      setReceipt(await resellerLeadService.submit(lead));
      analyticsService.track({ event: "generate_lead", form_type: "revendedor" });
    } catch {
      setFailed(true);
    }
  }, focusFirstError);

  const restart = () => {
    form.reset(DEFAULT_VALUES);
    setReceipt(undefined);
  };

  return {
    form,
    sections,
    // Opções de Estado e Cidade vindas do IBGE, no formato que o formulário espera.
    localityOptions: {
      state: {
        options: places.states.map((item) => ({ value: item.uf, label: item.name })),
        disabled: places.statesStatus !== "ready",
        placeholder:
          places.statesStatus === "loading" ? "Carregando estados…" : "Selecione o estado",
        ...(places.statesStatus === "error" && {
          error: "Não foi possível carregar os estados do IBGE.",
          onRetry: places.retryStates,
        }),
      },
      city: {
        options: places.cities.map((city) => ({ value: city, label: city })),
        disabled: places.citiesStatus !== "ready",
        placeholder:
          places.citiesStatus === "idle"
            ? "Escolha o estado primeiro"
            : places.citiesStatus === "loading"
              ? "Carregando cidades…"
              : "Selecione a cidade",
        ...(places.citiesStatus === "error" && {
          error: "Não foi possível carregar as cidades do IBGE.",
          onRetry: places.retryCities,
        }),
      },
    },
    onSubmit,
    receipt,
    failed,
    restart,
  };
};

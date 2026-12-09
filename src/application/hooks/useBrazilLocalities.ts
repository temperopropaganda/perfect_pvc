import { useEffect, useState } from "react";

import type { BrazilStateType, LocalitiesGatewayType } from "@src/domain/types/locality-type";

export type LoadStatus = "idle" | "loading" | "ready" | "error";

type Result<T> = { key: string; status: "ready"; data: T } | { key: string; status: "error" };

// Busca uma lista quando `key` muda. O status de carregamento é derivado da chave da última
// resposta, para não precisar de setState síncrono dentro do efeito.
const useRemoteList = <T>(key: string | undefined, load: () => Promise<T[]>) => {
  const [result, setResult] = useState<Result<T[]>>();

  useEffect(() => {
    if (!key) return;
    let active = true;
    load().then(
      (data) => active && setResult({ key, status: "ready", data }),
      () => active && setResult({ key, status: "error" }),
    );
    return () => {
      active = false;
    };
    // `load` muda a cada render; a chave já identifica a requisição.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = key && result?.key === key ? result : undefined;
  const status: LoadStatus = !key ? "idle" : (current?.status ?? "loading");
  const data = current?.status === "ready" ? current.data : [];
  return { data, status };
};

export const useBrazilLocalities = (gateway: LocalitiesGatewayType, uf: string | undefined) => {
  const [statesAttempt, setStatesAttempt] = useState(0);
  const [citiesAttempt, setCitiesAttempt] = useState(0);

  const states = useRemoteList<BrazilStateType>(`estados:${statesAttempt}`, gateway.listStates);
  const cities = useRemoteList<string>(uf ? `${uf}:${citiesAttempt}` : undefined, () =>
    gateway.listCities(uf ?? ""),
  );

  return {
    states: states.data,
    statesStatus: states.status,
    cities: cities.data,
    citiesStatus: cities.status,
    retryStates: () => setStatesAttempt((attempt) => attempt + 1),
    retryCities: () => setCitiesAttempt((attempt) => attempt + 1),
  };
};

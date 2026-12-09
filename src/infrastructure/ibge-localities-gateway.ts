import { z } from "zod";

import type { BrazilStateType, LocalitiesGatewayType } from "@src/domain/types/locality-type";

// API pública de localidades do IBGE: https://servicodados.ibge.gov.br/api/docs/localidades
const BASE_URL = "https://servicodados.ibge.gov.br/api/v1/localidades";
const TIMEOUT_MS = 10_000;

const statesResponse = z.array(z.object({ sigla: z.string(), nome: z.string() }));
const citiesResponse = z.array(z.object({ nome: z.string() }));

const byName = (a: string, b: string) => a.localeCompare(b, "pt-BR");

const getJson = async (path: string) => {
  const response = await fetch(`${BASE_URL}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`IBGE respondeu ${response.status} em ${path}`);
  const body: unknown = await response.json();
  return body;
};

// Estados e municípios quase nunca mudam: cada lista é pedida uma vez por visita. Uma falha sai do
// cache para que "Tentar de novo" faça uma nova requisição.
const cached = <T>(cache: Map<string, Promise<T>>, key: string, load: () => Promise<T>) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const request = load().catch((error: unknown) => {
    cache.delete(key);
    throw error;
  });
  cache.set(key, request);
  return request;
};

const statesCache = new Map<string, Promise<BrazilStateType[]>>();
const citiesCache = new Map<string, Promise<string[]>>();

export const ibgeLocalitiesGateway: LocalitiesGatewayType = {
  listStates: () =>
    cached(statesCache, "all", async () => {
      const states = statesResponse.parse(await getJson("/estados"));
      return states
        .map((state) => ({ uf: state.sigla, name: state.nome }))
        .sort((a, b) => byName(a.name, b.name));
    }),

  listCities: (uf) =>
    cached(citiesCache, uf, async () => {
      const cities = citiesResponse.parse(
        await getJson(`/estados/${encodeURIComponent(uf)}/municipios`),
      );
      return cities.map((city) => city.nome).sort(byName);
    }),
};

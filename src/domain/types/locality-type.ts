export type BrazilStateType = {
  uf: string;
  name: string;
};

// Fonte de estados e municípios. A implementação atual consulta a API de localidades do IBGE.
export type LocalitiesGatewayType = {
  listStates: () => Promise<BrazilStateType[]>;
  listCities: (uf: string) => Promise<string[]>;
};

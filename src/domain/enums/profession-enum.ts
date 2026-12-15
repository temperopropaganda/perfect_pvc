export enum ProfessionEnum {
  Arquiteto = "arquiteto",
  Engenheiro = "engenheiro",
  DesignerInteriores = "designer-interiores",
}

export const PROFESSION_LABELS: Record<ProfessionEnum, string> = {
  [ProfessionEnum.Arquiteto]: "Arquiteto(a)",
  [ProfessionEnum.Engenheiro]: "Engenheiro(a)",
  [ProfessionEnum.DesignerInteriores]: "Designer de interiores",
};

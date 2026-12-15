import { PROFESSION_LABELS, ProfessionEnum } from "@src/domain/enums/profession-enum";

export const professionOptions = () =>
  Object.values(ProfessionEnum).map((value) => ({ value, label: PROFESSION_LABELS[value] }));

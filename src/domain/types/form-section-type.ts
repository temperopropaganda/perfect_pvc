export type FormOptionType = { value: string; label: string };

type FieldBase<TName extends string> = {
  name: TName;
  label: string;
  required: boolean;
  hint?: string;
  // O campo só aparece quando outro campo tem o valor indicado.
  visibleWhen?: { field: TName; equals: string };
  // Ocupa as duas colunas da grade.
  wide?: boolean;
};

export type FormFieldType<TName extends string = string> = FieldBase<TName> &
  (
    | {
        kind: "text" | "email" | "tel" | "cnpj";
        autoComplete?: string;
        placeholder?: string;
      }
    | { kind: "textarea"; placeholder?: string }
    | { kind: "select"; placeholder: string; options: FormOptionType[] }
  );

export type FormSectionType<TName extends string = string> = {
  id: string;
  title: string;
  description?: string;
  fields: FormFieldType<TName>[];
};

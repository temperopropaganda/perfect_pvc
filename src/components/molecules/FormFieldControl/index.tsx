import type { ChangeEvent } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";

import { Dropdown } from "@src/components/atoms/Dropdown";
import { maskCnpj, maskPhone } from "@src/lib/masks";
import { cn } from "@src/lib/utils";

export type FieldOption = { value: string; label: string };

export type FieldConfig = {
  name: string;
  label: string;
  required: boolean;
  hint?: string;
  visibleWhen?: { field: string; equals: string };
  wide?: boolean;
} & (
  | { kind: "text" | "email" | "tel" | "cnpj"; autoComplete?: string; placeholder?: string }
  | { kind: "textarea"; placeholder?: string }
  | { kind: "select"; placeholder: string; options: FieldOption[] }
);

// Opções que dependem de dados externos (ex.: estados e cidades do IBGE) e substituem as da config.
export type DynamicOptions = {
  options: FieldOption[];
  disabled?: boolean;
  placeholder?: string;
  error?: string;
  onRetry?: () => void;
};

type FormFieldControlProps = {
  field: FieldConfig;
  dynamic?: DynamicOptions | undefined;
};

const MASKS = { cnpj: maskCnpj, tel: maskPhone } as const;

const INPUT_TYPES = { text: "text", email: "email", tel: "tel", cnpj: "text" } as const;

const controlClass =
  "w-full rounded-xl border border-border bg-card px-4 text-base text-foreground outline-none transition-colors duration-300 placeholder:text-graphite-400 hover:border-foreground/30 focus:border-foreground/60 aria-invalid:border-destructive aria-invalid:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass = "text-[15px] font-medium text-foreground";

// Campo obrigatório: asterisco vermelho ao lado do rótulo (o leitor de tela recebe aria-required).
const LabelText = ({ label, required }: { label: string; required: boolean }) => (
  <>
    {label}
    {required && (
      <span aria-hidden="true" className="ml-1 text-destructive">
        *
      </span>
    )}
  </>
);

export const FormFieldControl = ({ field, dynamic }: FormFieldControlProps) => {
  const { register, control, formState } = useFormContext();
  const watched = useWatch({ name: field.visibleWhen?.field ?? field.name });

  if (field.visibleWhen && watched !== field.visibleWhen.equals) return null;

  const error = formState.errors[field.name]?.message;
  const message = typeof error === "string" ? error : undefined;
  const labelId = `${field.name}-rotulo`;
  const errorId = `${field.name}-erro`;
  const hintId = `${field.name}-dica`;
  const describedBy = [message && errorId, field.hint && hintId].filter(Boolean).join(" ");
  const a11y = {
    "aria-invalid": message ? true : undefined,
    "aria-describedby": describedBy || undefined,
    "aria-required": field.required || undefined,
  };

  const wrapperClass = cn("flex flex-col gap-2.5", field.wide && "sm:col-span-2");

  const feedback = (
    <>
      {field.hint && (
        <span id={hintId} className="text-sm text-graphite-500">
          {field.hint}
        </span>
      )}
      {message && (
        <span id={errorId} className="text-sm text-destructive">
          {message}
        </span>
      )}
      {dynamic?.error && (
        <span role="alert" className="flex flex-wrap gap-x-2 text-sm text-destructive">
          {dynamic.error}
          {dynamic.onRetry && (
            <button
              type="button"
              onClick={dynamic.onRetry}
              className="font-medium text-foreground underline underline-offset-4"
            >
              Tentar de novo
            </button>
          )}
        </span>
      )}
    </>
  );

  if (field.kind === "select") {
    const options = dynamic?.options ?? field.options;
    const placeholder = dynamic?.placeholder ?? field.placeholder;

    return (
      <div className={wrapperClass}>
        <span id={labelId} className={labelClass}>
          <LabelText label={field.label} required={field.required} />
        </span>
        <Controller
          name={field.name}
          control={control}
          render={({ field: controller }) => (
            <Dropdown
              options={options}
              value={typeof controller.value === "string" ? controller.value : ""}
              onChange={controller.onChange}
              onBlur={controller.onBlur}
              placeholder={placeholder}
              disabled={dynamic?.disabled}
              invalid={Boolean(message)}
              triggerRef={controller.ref}
              labelledBy={labelId}
              describedBy={a11y["aria-describedby"]}
              required={field.required}
            />
          )}
        />
        {feedback}
      </div>
    );
  }

  if (field.kind === "textarea") {
    return (
      <label className={wrapperClass}>
        <span className={labelClass}>
          <LabelText label={field.label} required={field.required} />
        </span>
        <textarea
          rows={5}
          placeholder={field.placeholder}
          className={cn(controlClass, "resize-y py-3.5")}
          {...a11y}
          {...register(field.name)}
        />
        {feedback}
      </label>
    );
  }

  const registration = register(field.name);
  const mask = field.kind === "cnpj" || field.kind === "tel" ? MASKS[field.kind] : undefined;
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (mask) event.target.value = mask(event.target.value);
    return registration.onChange(event);
  };

  return (
    <label className={wrapperClass}>
      <span className={labelClass}>
        <LabelText label={field.label} required={field.required} />
      </span>
      <input
        type={INPUT_TYPES[field.kind]}
        inputMode={field.kind === "cnpj" ? "numeric" : undefined}
        autoComplete={field.autoComplete}
        placeholder={field.placeholder}
        className={cn(controlClass, "h-13")}
        {...a11y}
        {...registration}
        onChange={handleChange}
      />
      {feedback}
    </label>
  );
};

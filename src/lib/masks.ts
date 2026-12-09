const digitsOf = (value: string, max: number) => value.replace(/\D/g, "").slice(0, max);

// 00.000.000/0000-00
export const maskCnpj = (value: string) => {
  const digits = digitsOf(value, 14);
  const parts = [
    digits.slice(0, 2),
    digits.slice(2, 5),
    digits.slice(5, 8),
    digits.slice(8, 12),
    digits.slice(12, 14),
  ];
  const separators = ["", ".", ".", "/", "-"];
  return parts.reduce(
    (masked, part, index) => (part ? masked + separators[index] + part : masked),
    "",
  );
};

// (00) 0000-0000 ou (00) 00000-0000
export const maskPhone = (value: string) => {
  const digits = digitsOf(value, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : "";
  const area = digits.slice(0, 2);
  const number = digits.slice(2);
  const split = number.length > 8 ? 5 : 4;
  const tail = number.length > split ? `-${number.slice(split)}` : "";
  return `(${area}) ${number.slice(0, split)}${tail}`;
};

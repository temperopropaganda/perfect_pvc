const onlyDigits = (value: string) => value.replace(/\D/g, "");

const checkDigit = (digits: number[], weights: number[]) => {
  const sum = weights.reduce((total, weight, index) => total + weight * digits[index], 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
};

// Confere os dois dígitos verificadores do CNPJ (cálculo da Receita Federal, módulo 11).
export const isValidCnpj = (value: string) => {
  const digits = onlyDigits(value).split("").map(Number);
  if (digits.length !== 14 || new Set(digits).size === 1) return false;

  const first = checkDigit(digits, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = checkDigit(digits, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return digits[12] === first && digits[13] === second;
};

// Celular (11 dígitos, com o 9) ou fixo (10 dígitos), sempre com DDD.
export const isValidBrazilianPhone = (value: string) => {
  const digits = onlyDigits(value);
  return digits.length === 10 || (digits.length === 11 && digits[2] === "9");
};

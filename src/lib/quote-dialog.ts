import { useSyncExternalStore } from "react";

// Estado do modal de orçamento, compartilhado pelo site inteiro: qualquer botão "Solicitar
// orçamento" (header, páginas, produtos) chama openQuote e o App mostra o modal. Fica em lib
// porque os componentes de todas as camadas precisam abrir o modal sem depender da aplicação.
export type QuoteRequestOrigin = {
  // Onde o botão está (ex.: "header", "produto", "cta-final"), para a medição.
  origin: string;
  // Produto já escolhido quando o pedido parte da página de um produto.
  product?: string;
};

type QuoteDialogState = {
  open: boolean;
  request: QuoteRequestOrigin;
  // Muda a cada abertura: o formulário recomeça limpo (e com o produto certo) em cada pedido.
  session: number;
};

let state: QuoteDialogState = { open: false, request: { origin: "site" }, session: 0 };
const listeners = new Set<() => void>();

const emit = (next: QuoteDialogState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const openQuote = (request: QuoteRequestOrigin) =>
  emit({ open: true, request, session: state.session + 1 });

export const closeQuote = () => emit({ ...state, open: false });

export const useQuoteDialog = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );

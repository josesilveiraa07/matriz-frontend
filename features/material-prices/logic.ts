import { ApiError, messageForError } from "@/lib/api/errors";
import type { CompanyMaterialPrice } from "@/lib/api/types";
import { canAccess, type Role } from "@/lib/auth/roles";

/** Who may define, alter and remove prices (ConfigureRates) and who may read them (ViewPrices). */
export const PRICE_EDIT_ROLES: readonly Role[] = ["admin"];
export const PRICE_VIEW_ROLES: readonly Role[] = ["admin", "estimator"];

/** Highest Preço do material the API accepts, in cents per kg (R$ 999.999,99). Mirrors `SetMaterialPriceRequest` in the API. */
export const MAX_PRICE_CENTS_PER_KG = 99_999_999;

export type PriceRejection = "empty" | "invalid" | "not_positive" | "too_many_decimals" | "too_large";

export type PriceParse = { ok: true; cents: number } | { ok: false; reason: PriceRejection };

const WHOLE_REAIS = /^\d+$/;
const WHOLE_REAIS_WITH_THOUSANDS = /^\d{1,3}(\.\d{3})+$/;
const DOT_DECIMAL = /^\d+\.(\d{1,2})$/;

/**
 * Reads what the user typed in R$/kg (pt-BR: "12,50", "1.234,56", "R$ 12,5") into whole cents.
 * A lone dot followed by 1 or 2 digits ("12.50") counts as a decimal separator; followed by 3
 * digits ("1.234") it is a thousands separator. Fractions of a cent are refused, never rounded.
 */
export function parsePriceToCents(input: string): PriceParse {
  const text = input.trim().replace(/^R\$\s*/i, "");
  if (text === "") return { ok: false, reason: "empty" };
  if (!/^[\d.,]+$/.test(text)) return { ok: false, reason: "invalid" };

  const split = splitReaisAndCents(text);
  if (split === null) return { ok: false, reason: "invalid" };
  if (split.decimals.length > 2) return { ok: false, reason: "too_many_decimals" };
  if (split.reais.length > 9) return { ok: false, reason: "too_large" };

  const cents = Number(split.reais) * 100 + Number(split.decimals.padEnd(2, "0"));
  if (cents === 0) return { ok: false, reason: "not_positive" };
  if (cents > MAX_PRICE_CENTS_PER_KG) return { ok: false, reason: "too_large" };
  return { ok: true, cents };
}

function splitReaisAndCents(text: string): { reais: string; decimals: string } | null {
  const commaParts = text.split(",");
  if (commaParts.length > 2) return null;

  if (commaParts.length === 2) {
    const [reais = "", decimals = ""] = commaParts;
    if (!isWholeReais(reais) || !/^\d+$/.test(decimals)) return null;
    return { reais: reais.replaceAll(".", ""), decimals };
  }

  if (isWholeReais(text)) return { reais: text.replaceAll(".", ""), decimals: "" };
  const dotDecimal = DOT_DECIMAL.exec(text);
  if (dotDecimal) return { reais: text.slice(0, text.indexOf(".")), decimals: dotDecimal[1] ?? "" };
  return null;
}

function isWholeReais(text: string): boolean {
  return WHOLE_REAIS.test(text) || WHOLE_REAIS_WITH_THOUSANDS.test(text);
}

export function messageForRejection(reason: PriceRejection): string {
  switch (reason) {
    case "empty":
      return "Informe o preço em R$/kg.";
    case "not_positive":
      return "O preço precisa ser maior que zero.";
    case "too_many_decimals":
      return "Use no máximo 2 casas decimais (centavos).";
    case "too_large":
      return `O preço máximo é ${formatPricePerKg(MAX_PRICE_CENTS_PER_KG)}.`;
    case "invalid":
      return "Informe um valor em reais, como 12,50.";
    default: {
      const unreachable: never = reason;
      return unreachable;
    }
  }
}

/** Formik `validate` for the price field: the message to show, or undefined when the value is accepted. */
export function validatePriceInput(input: string): string | undefined {
  const parsed = parsePriceToCents(input);
  return parsed.ok ? undefined : messageForRejection(parsed.reason);
}

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+$)/g, ".");
}

function centsToParts(cents: number): { reais: string; centavos: string } {
  return { reais: String(Math.floor(cents / 100)), centavos: String(cents % 100).padStart(2, "0") };
}

/** "R$ 12,50/kg", the way the list shows a Preço do material. */
export function formatPricePerKg(cents: number): string {
  const { reais, centavos } = centsToParts(cents);
  return `R$ ${groupThousands(reais)},${centavos}/kg`;
}

/** The price as the edit field shows it: "12,50", no symbol and no thousands separator. */
export function formatCentsInput(cents: number): string {
  const { reais, centavos } = centsToParts(cents);
  return `${reais},${centavos}`;
}

/** ConfigureRates in the API: only the Administrador da empresa defines, alters and removes prices. */
export function canEditPrices(role: string): boolean {
  return canAccess(role, PRICE_EDIT_ROLES);
}

/** ViewPrices in the API: Administrador da empresa and Orçamentista read prices; Produção does not. */
export function canViewPrices(role: string): boolean {
  return canAccess(role, PRICE_VIEW_ROLES);
}

export function replaceMaterialPrice(
  list: readonly CompanyMaterialPrice[],
  updated: CompanyMaterialPrice,
): CompanyMaterialPrice[] {
  return list.map((m) => (m.uuid === updated.uuid ? updated : m));
}

/** What to tell the user when saving or removing a price fails. */
export function describePriceFailure(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.details.price_cents_per_kg) return "Informe um preço maior que zero, com no máximo 2 casas decimais.";
    if (error.code === "MATERIAL_NOT_FOUND") return "Este material não existe mais ou foi desativado. Atualize a página.";
  }
  return messageForError(error);
}

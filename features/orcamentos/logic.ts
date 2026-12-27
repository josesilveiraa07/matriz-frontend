import { canEditPrices, canViewPrices } from "@/features/material-prices/logic";
import type { CompanyMaterialPrice } from "@/lib/api/types";

export interface MissingPriceWarning {
  /** Active Materials with no Preço do material in the Empresa. */
  count: number;
  message: string;
  /** True when the user may set prices (ConfigureRates), so the warning can lead to the price screen. */
  linkToPrices: boolean;
}

/** Whether the company Materials may be requested at all: only a known profile that views prices (ViewPrices). */
export function shouldLoadMaterialPrices(role: string | undefined): boolean {
  return role !== undefined && canViewPrices(role);
}

/**
 * The warning shown before a Requisição is sent: the Prévia de custo de material will leave out
 * every Material without price. Null (no warning, no noise) for who cannot view prices, while the
 * Materials are not loaded or failed to load, and when all of them have a price.
 */
export function missingPriceWarning(
  role: string,
  materials: readonly CompanyMaterialPrice[] | undefined,
): MissingPriceWarning | null {
  if (!canViewPrices(role) || materials === undefined) return null;

  const count = materials.filter((material) => material.price_cents_per_kg === null).length;
  if (count === 0) return null;

  return {
    count,
    message: `${count} ${count === 1 ? "material sem preço" : "materiais sem preço"}: a Prévia pode sair incompleta`,
    linkToPrices: canEditPrices(role),
  };
}

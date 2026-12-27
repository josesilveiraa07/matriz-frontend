import { describe, expect, it } from "vitest";
import { missingPriceWarning, shouldLoadMaterialPrices } from "@/features/orcamentos/logic";
import type { CompanyMaterialPrice } from "@/lib/api/types";

const material = (key: string, cents: number | null): CompanyMaterialPrice => ({
  uuid: `uuid-${key}`,
  key,
  name: key,
  price_cents_per_kg: cents,
});

const PRICED = material("steel", 1200);
const UNPRICED = [material("cast_iron", null), material("bronze", null), material("rubber", null)];

describe("missingPriceWarning", () => {
  it("conta todos os Materiais ativos sem preço e avisa que a Prévia pode sair incompleta", () => {
    const warning = missingPriceWarning("estimator", [PRICED, ...UNPRICED]);

    expect(warning?.count).toBe(3);
    expect(warning?.message).toBe("3 materiais sem preço: a Prévia pode sair incompleta");
  });

  it("usa o singular para 1 material", () => {
    expect(missingPriceWarning("estimator", [PRICED, UNPRICED[0]!])?.message).toBe(
      "1 material sem preço: a Prévia pode sair incompleta",
    );
  });

  it("some quando todos os Materiais têm preço ou não há Materiais", () => {
    expect(missingPriceWarning("admin", [PRICED, material("bronze", 800)])).toBeNull();
    expect(missingPriceWarning("admin", [])).toBeNull();
  });

  it("não aparece para Produção nem para perfil desconhecido, mesmo com dados", () => {
    expect(missingPriceWarning("production", UNPRICED)).toBeNull();
    expect(missingPriceWarning("", UNPRICED)).toBeNull();
  });

  it("não aparece enquanto carrega ou quando a consulta falhou (sem dados)", () => {
    expect(missingPriceWarning("admin", undefined)).toBeNull();
  });

  it("dá o link para a tela de preços só a quem configura preços (Administrador da empresa)", () => {
    expect(missingPriceWarning("admin", UNPRICED)?.linkToPrices).toBe(true);
    expect(missingPriceWarning("estimator", UNPRICED)?.linkToPrices).toBe(false);
  });
});

describe("shouldLoadMaterialPrices", () => {
  it("só pede os preços a quem os vê", () => {
    expect(shouldLoadMaterialPrices("admin")).toBe(true);
    expect(shouldLoadMaterialPrices("estimator")).toBe(true);
  });

  it("nunca pede os preços para Produção, perfil desconhecido ou usuário ainda não carregado", () => {
    expect(shouldLoadMaterialPrices("production")).toBe(false);
    expect(shouldLoadMaterialPrices("")).toBe(false);
    expect(shouldLoadMaterialPrices(undefined)).toBe(false);
  });
});

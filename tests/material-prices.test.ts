import { describe, expect, it } from "vitest";
import {
  canEditPrices,
  canViewPrices,
  describePriceFailure,
  formatCentsInput,
  formatPricePerKg,
  messageForRejection,
  parsePriceToCents,
  validatePriceInput,
} from "@/features/material-prices/logic";
import { ApiError } from "@/lib/api/errors";
import { replaceByUuid } from "@/lib/collections";
import type { CompanyMaterialPrice } from "@/lib/api/types";
import { menuForRole } from "@/lib/auth/roles";
import { isCompanyPath } from "@/lib/auth/redirect";

describe("parsePriceToCents", () => {
  it.each([
    ["12,50", 1250],
    ["12,5", 1250],
    ["12", 1200],
    ["0,01", 1],
    ["R$ 12,50", 1250],
    ["  8,05 ", 805],
    ["1.234,56", 123456],
    ["1.234", 123400],
    ["12.50", 1250],
    ["12.5", 1250],
    ["999.999,99", 99999999],
    ["1.500", 150000],
    ["007,50", 750],
    ["0000000012,50", 1250],
  ])("aceita %j como %i centavos", (input, cents) => {
    expect(parsePriceToCents(input)).toEqual({ ok: true, cents });
  });

  it.each([
    ["", "empty"],
    ["   ", "empty"],
    ["0", "not_positive"],
    ["0,00", "not_positive"],
    ["-5", "invalid"],
    ["-5,00", "invalid"],
    ["8,505", "too_many_decimals"],
    ["12,345,6", "invalid"],
    ["abc", "invalid"],
    ["12,5x", "invalid"],
    ["1,2,3", "invalid"],
    ["12.34.5", "invalid"],
    ["1.00.000", "invalid"],
    ["1.000.000,00", "too_large"],
    ["0.500", "invalid"],
    ["01.500", "invalid"],
    ["0.500,00", "invalid"],
    ["12345678901", "too_large"],
  ])("recusa %j (%s)", (input, reason) => {
    expect(parsePriceToCents(input)).toEqual({ ok: false, reason });
  });
});

describe("formatação", () => {
  it.each([
    [1250, "R$ 12,50/kg"],
    [805, "R$ 8,05/kg"],
    [1, "R$ 0,01/kg"],
    [100, "R$ 1,00/kg"],
    [123456, "R$ 1.234,56/kg"],
    [99999999, "R$ 999.999,99/kg"],
  ])("%i centavos aparecem como %s", (cents, text) => {
    expect(formatPricePerKg(cents)).toBe(text);
  });

  it("o valor de edição volta para o campo sem símbolo nem milhar", () => {
    expect(formatCentsInput(1250)).toBe("12,50");
    expect(formatCentsInput(123456)).toBe("1234,56");
    expect(parsePriceToCents(formatCentsInput(123456))).toEqual({ ok: true, cents: 123456 });
  });
});

describe("validação do campo de preço", () => {
  it("devolve undefined quando o valor é aceito", () => {
    expect(validatePriceInput("12,50")).toBeUndefined();
  });

  it.each([
    ["", "Informe o preço em R$/kg."],
    ["0", "O preço precisa ser maior que zero."],
    ["8,505", "Use no máximo 2 casas decimais (centavos)."],
    ["abc", "Informe um valor em reais, como 12,50."],
    ["1.000.000,00", "O preço máximo é R$ 999.999,99/kg."],
  ])("%j => %s", (input, message) => {
    expect(validatePriceInput(input)).toBe(message);
  });

  it("toda recusa tem mensagem", () => {
    for (const reason of ["empty", "invalid", "not_positive", "too_many_decimals", "too_large"] as const) {
      expect(messageForRejection(reason).length).toBeGreaterThan(0);
    }
  });
});

describe("perfis", () => {
  it("só o administrador edita preços", () => {
    expect(canEditPrices("admin")).toBe(true);
    expect(canEditPrices("estimator")).toBe(false);
    expect(canEditPrices("production")).toBe(false);
    expect(canEditPrices("root")).toBe(false);
  });

  it("administrador e orçamentista veem; produção não", () => {
    expect(canViewPrices("admin")).toBe(true);
    expect(canViewPrices("estimator")).toBe(true);
    expect(canViewPrices("production")).toBe(false);
  });

  it("o item de menu vale para quem pode ver, e a rota é da área da empresa", () => {
    for (const role of ["admin", "estimator", "production"]) {
      expect(menuForRole(role).some((m) => m.key === "precos-materiais")).toBe(canViewPrices(role));
    }
    expect(isCompanyPath("/precos-materiais")).toBe(true);
  });
});

describe("estado da lista", () => {
  const steel: CompanyMaterialPrice = { uuid: "m1", key: "steel", name: "Aço", price_cents_per_kg: 1250 };
  const bronze: CompanyMaterialPrice = { uuid: "m2", key: "bronze", name: "Bronze", price_cents_per_kg: null };

  it("substitui só o material atualizado", () => {
    const out = replaceByUuid([steel, bronze], { ...bronze, price_cents_per_kg: 3000 });
    expect(out[0]).toBe(steel);
    expect(out[1]?.price_cents_per_kg).toBe(3000);
  });
});

describe("falhas da API", () => {
  it("preço recusado pela API vira a regra do preço", () => {
    const error = new ApiError(422, { code: "VALIDATION_FAILED", details: { price_cents_per_kg: ["MIN"] } });
    expect(describePriceFailure(error)).toBe("Informe um preço maior que zero, com no máximo 2 casas decimais.");
  });

  it("material desativado ou inexistente pede para atualizar a lista", () => {
    expect(describePriceFailure(new ApiError(404, { code: "MATERIAL_NOT_FOUND" }))).toBe(
      "Este material não existe mais ou foi desativado. Recarregue a lista.",
    );
  });

  it("demais falhas usam a mensagem padrão", () => {
    expect(describePriceFailure(new ApiError(403, { code: "FORBIDDEN" }))).toContain("não tem permissão");
    expect(describePriceFailure(new Error("x"))).toBe("Algo deu errado. Tente novamente.");
  });
});

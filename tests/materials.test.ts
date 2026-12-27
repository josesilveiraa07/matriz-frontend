import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { config as proxyConfig, proxy } from "@/proxy";
import { ApiError } from "@/lib/api/errors";
import type { Material } from "@/lib/api/types";
import { replaceByUuid } from "@/lib/collections";
import { isCompanyPath, loginUrlFor } from "@/lib/auth/redirect";
import {
  countByState,
  deactivationWarning,
  dialogTitle,
  formatDensity,
  materialCreateSchema,
  materialEditSchema,
  materialFieldErrors,
  parseDensity,
  sortMaterials,
  toCreatePayload,
  toEditPayload,
  type MaterialDialog,
} from "@/features/materials/logic";

const steel: Material = { uuid: "m1", key: "steel", name: "Aço", density_kg_m3: 7850, active: true };
const brass: Material = { uuid: "m2", key: "brass", name: "Latão", density_kg_m3: 8500.5, active: false };
const cast: Material = { uuid: "m3", key: "cast_iron", name: "Ferro fundido", density_kg_m3: 7200, active: true };

describe("densidade", () => {
  it.each([
    ["7850", 7850],
    ["7850,5", 7850.5],
    ["7.850", 7850],
    ["7.850,25", 7850.25],
    ["7850.5", 7850.5],
    ["  1300 ", 1300],
    ["0,5", 0.5],
  ])("interpreta %j como %d", (text, value) => {
    expect(parseDensity(text)).toBe(value);
  });

  it.each(["", "   ", "abc", "-5", "0", "0,00", "1,2,3", "7850,123", "100001", "1e3", "7850 kg"])(
    "recusa %j",
    (text) => {
      expect(parseDensity(text)).toBeNull();
    },
  );

  it("formata em português", () => {
    expect(formatDensity(7850)).toBe("7.850");
    expect(formatDensity(8500.5)).toBe("8.500,5");
    expect(formatDensity(1300.25)).toBe("1.300,25");
  });
});

describe("formulário de Material", () => {
  const valid = { name: "Latão", key: "brass", density: "8500,5" };

  it("aceita um cadastro válido", async () => {
    await expect(materialCreateSchema.isValid(valid)).resolves.toBe(true);
  });

  it.each([
    ["Brass", "maiúscula"],
    ["brass alloy", "espaço"],
    ["latão", "acento"],
    ["_brass", "começa com sublinhado"],
    ["brass_", "termina com sublinhado"],
    ["brass__alloy", "sublinhado duplo"],
    ["1brass", "começa com número"],
    ["", "vazia"],
  ])("recusa a chave %j (%s)", async (key) => {
    await expect(materialCreateSchema.isValid({ ...valid, key })).resolves.toBe(false);
  });

  it("aceita chave em snake_case", async () => {
    await expect(materialCreateSchema.isValid({ ...valid, key: "stainless_steel_304" })).resolves.toBe(true);
  });

  it("exige nome e densidade maior que zero", async () => {
    await expect(materialCreateSchema.isValid({ ...valid, name: "  " })).resolves.toBe(false);
    await expect(materialCreateSchema.isValid({ ...valid, density: "0" })).resolves.toBe(false);
    await expect(materialCreateSchema.isValid({ ...valid, density: "-1" })).resolves.toBe(false);
    await expect(materialCreateSchema.isValid({ ...valid, density: "" })).resolves.toBe(false);
  });

  it("na edição a chave não faz parte do formulário", async () => {
    await expect(materialEditSchema.isValid({ name: "Latão", density: "8500" })).resolves.toBe(true);
    await expect(materialEditSchema.isValid({ name: "", density: "8500" })).resolves.toBe(false);
  });

  it("monta o corpo da requisição sem a chave na edição", () => {
    expect(toCreatePayload({ name: " Latão ", key: " brass ", density: "8.500,5" })).toEqual({
      name: "Latão",
      key: "brass",
      density_kg_m3: 8500.5,
    });
    expect(toEditPayload({ name: " Latão ", density: "8500" })).toEqual({ name: "Latão", density_kg_m3: 8500 });
  });

  it.each(["", "0", "abc", "-1", "1,234", "100.001"])("nunca monta um corpo com a densidade inválida %j", (density) => {
    expect(() => toEditPayload({ name: "Latão", density })).toThrow("Invalid density");
    expect(() => toCreatePayload({ name: "Latão", key: "brass", density })).toThrow("Invalid density");
  });
});

describe("lista de Materiais", () => {
  it("ordena por nome, como a API", () => {
    expect(sortMaterials([brass, steel, cast]).map((m) => m.key)).toEqual(["steel", "cast_iron", "brass"]);
  });

  it("substitui só o Material atualizado", () => {
    const out = replaceByUuid([steel, brass], { ...brass, active: true });
    expect(out[0]).toBe(steel);
    expect(out[1]?.active).toBe(true);
  });

  it("conta ativos e desativados", () => {
    expect(countByState([steel, brass, cast])).toEqual({ active: 2, deactivated: 1 });
    expect(countByState([])).toEqual({ active: 0, deactivated: 0 });
  });

  it("explica que desativar mantém o histórico", () => {
    const text = deactivationWarning(steel);
    expect(text).toContain("Aço");
    expect(text).toContain("histórico");
    expect(text).not.toMatch(/exclu/i);
  });
});

describe("diálogos", () => {
  it("dá um título a cada diálogo", () => {
    const cases: Array<[MaterialDialog, string]> = [
      [{ kind: "create" }, "Novo material"],
      [{ kind: "edit", material: steel }, "Editar material"],
      [{ kind: "deactivate", material: steel }, "Desativar material"],
    ];
    for (const [dialog, title] of cases) expect(dialogTitle(dialog)).toBe(title);
  });
});

describe("erros da API", () => {
  const validation = (details: Record<string, string[]>) => new ApiError(422, { code: "VALIDATION_FAILED", details });

  it("traduz os códigos de validação por campo", () => {
    const errors = materialFieldErrors(
      validation({ key: ["UNIQUE"], name: ["REQUIRED"], density_kg_m3: ["GT"] }),
    );
    expect(errors.key).toBe("Já existe um material com esta chave.");
    expect(errors.name).toBe("Campo obrigatório.");
    expect(errors.density).toBe("A densidade deve ser maior que zero.");
  });

  it.each([
    [{ key: ["REGEX"] }, "key", "minúsculas"],
    [{ density_kg_m3: ["NUMERIC"] }, "density", "número"],
    [{ density_kg_m3: ["DECIMAL"] }, "density", "2 casas"],
    [{ density_kg_m3: ["MAX"] }, "density", "100.000"],
  ])("traduz %j", (details, field, text) => {
    expect(materialFieldErrors(validation(details))[field]).toContain(text);
  });

  it("ignora erros que não são de validação", () => {
    expect(materialFieldErrors(new Error("x"))).toEqual({});
    expect(materialFieldErrors(new ApiError(500, { code: "INTERNAL_ERROR" }))).toEqual({});
  });
});

describe("rota /materiais é da plataforma", () => {
  const req = (path: string, cookie?: string) =>
    new NextRequest(`http://app.test${path}`, { headers: cookie ? { cookie } : {} });

  it("não é caminho da empresa", () => {
    expect(isCompanyPath("/materiais")).toBe(false);
    expect(loginUrlFor("/materiais")).toBe("/login");
  });

  it("está na lista de caminhos protegidos do proxy", () => {
    expect(proxyConfig.matcher).toContain("/materiais/:path*");
  });

  it("sem sessão da plataforma leva ao login da plataforma", () => {
    const res = proxy(req("/materiais"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login");
  });

  it("com sessão da plataforma abre a página", () => {
    expect(proxy(req("/materiais", "matriz_session=t")).status).toBe(200);
  });

  it("a sessão da empresa não abre a página da plataforma", () => {
    const res = proxy(req("/materiais", "matriz_company_session=t"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login");
  });
});

import { describe, expect, it } from "vitest";
import { canAccess, menuForRole, roleLabel } from "@/lib/auth/roles";

const keys = (role: string) => menuForRole(role).map((m) => m.key);

describe("menu por perfil", () => {
  it("administrador: usuários, configurações e orçamentos", () => {
    expect(keys("admin").sort()).toEqual(["configuracoes", "orcamentos", "usuarios"]);
  });
  it("orçamentista: só orçamentos", () => {
    expect(keys("estimator")).toEqual(["orcamentos"]);
  });
  it("produção: só lançamentos", () => {
    expect(keys("production")).toEqual(["lancamentos"]);
  });
  it("orçamentos disponível para administrador e orçamentista", () => {
    expect(menuForRole("admin").find((m) => m.key === "orcamentos")?.available).toBe(true);
    expect(menuForRole("estimator").find((m) => m.key === "orcamentos")?.available).toBe(true);
  });
  it("produção não vê orçamentos", () => {
    expect(menuForRole("production").some((m) => m.key === "orcamentos")).toBe(false);
  });
  it("perfil desconhecido não vê nada", () => {
    expect(keys("root")).toEqual([]);
    expect(canAccess("root", ["admin"])).toBe(false);
  });
  it("rótulos em português", () => {
    expect(roleLabel("admin")).toBe("Administrador da empresa");
    expect(roleLabel("estimator")).toBe("Orçamentista");
    expect(roleLabel("production")).toBe("Produção");
  });
});

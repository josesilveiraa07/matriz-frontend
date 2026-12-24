import { describe, expect, it } from "vitest";
import { ApiError, messageForError } from "@/lib/api/errors";
import type { CompanyUser } from "@/lib/api/types";
import { isCompanyPath } from "@/lib/auth/redirect";
import { menuForRole } from "@/lib/auth/roles";
import { ASSIGNABLE_ROLES, describeUserFailure, replaceUser } from "@/features/users/logic";

const ana: CompanyUser = { uuid: "u1", name: "Ana", email: "ana@x.com", role: "admin", active: true };
const bia: CompanyUser = { uuid: "u2", name: "Bia", email: "Bia@x.com", role: "estimator", active: false };

describe("gestão de usuários", () => {
  it("não oferece Produção no convite", () => {
    expect(ASSIGNABLE_ROLES).toEqual(["admin", "estimator"]);
  });
  it("substitui só o usuário atualizado", () => {
    const out = replaceUser([ana, bia], { ...bia, active: true });
    expect(out[0]).toBe(ana);
    expect(out[1]?.active).toBe(true);
  });
  it("USER_DEACTIVATED aponta o usuário desativado da lista (case-insensitive)", () => {
    const err = new ApiError(422, { code: "USER_DEACTIVATED" });
    const f = describeUserFailure(err, messageForError(err), { email: " bia@X.com ", users: [ana, bia] });
    expect(f).toMatchObject({ kind: "reactivate", user: bia });
    expect(f.message).toContain("desativado");
  });
  it("USER_DEACTIVATED sem usuário na lista não oferece ação direta", () => {
    const err = new ApiError(422, { code: "USER_DEACTIVATED" });
    expect(describeUserFailure(err, "m", { email: "z@x.com", users: [ana] })).toMatchObject({ kind: "reactivate", user: null });
  });
  it("demais erros viram mensagem simples", () => {
    expect(describeUserFailure(new ApiError(409, { code: "EMAIL_ALREADY_IN_USE" }), "m", { users: [] }).kind).toBe("message");
  });
  it("mensagens em português para os códigos novos", () => {
    expect(messageForError(new ApiError(409, { code: "EMAIL_ALREADY_IN_USE" }))).toContain("já está em uso");
    expect(messageForError(new ApiError(422, { code: "LAST_ADMINISTRATOR" }))).toContain("ao menos um Administrador da empresa ativo");
  });
  it("minha conta é rota da empresa", () => {
    expect(isCompanyPath("/minha-conta")).toBe(true);
  });
  it("menu Usuários disponível só para admin", () => {
    expect(menuForRole("admin").find((m) => m.key === "usuarios")?.available).toBe(true);
    expect(menuForRole("estimator").some((m) => m.key === "usuarios")).toBe(false);
  });
});

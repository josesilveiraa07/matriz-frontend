import { describe, expect, it } from "vitest";
import { ApiError, messageForError } from "@/lib/api/errors";
import type { CompanyUser } from "@/lib/api/types";
import { isCompanyPath } from "@/lib/auth/redirect";
import { userInviteSchema } from "@/lib/api/schemas";
import { menuForRole } from "@/lib/auth/roles";
import { ASSIGNABLE_ROLES, deactivationWarning, describeUserFailure, isAssignable, replaceUser } from "@/features/users/logic";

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
    const err = new ApiError(409, { code: "USER_DEACTIVATED" });
    const f = describeUserFailure(err, messageForError(err), { email: " bia@X.com ", users: [ana, bia] });
    expect(f).toMatchObject({ kind: "reactivate", user: bia });
    expect(f.message).toContain("desativado");
  });
  it("USER_DEACTIVATED sem usuário na lista não oferece ação direta", () => {
    const err = new ApiError(409, { code: "USER_DEACTIVATED" });
    expect(describeUserFailure(err, "m", { email: "z@x.com", users: [ana] })).toMatchObject({ kind: "reactivate", user: null });
  });
  it("demais erros viram mensagem simples", () => {
    expect(describeUserFailure(new ApiError(409, { code: "EMAIL_ALREADY_IN_USE" }), "m", { users: [] }).kind).toBe("message");
  });
  it("mensagens em português para os códigos novos", () => {
    expect(messageForError(new ApiError(409, { code: "EMAIL_ALREADY_IN_USE" }))).toContain("já está em uso");
    expect(messageForError(new ApiError(409, { code: "LAST_ADMINISTRATOR" }))).toContain("ao menos um Administrador da empresa ativo");
  });
  it("minha conta é rota da empresa", () => {
    expect(isCompanyPath("/minha-conta")).toBe(true);
  });
  it("menu Usuários disponível só para admin", () => {
    expect(menuForRole("admin").find((m) => m.key === "usuarios")?.available).toBe(true);
    expect(menuForRole("estimator").some((m) => m.key === "usuarios")).toBe(false);
  });
  it("Produção não é atribuível no convite nem aceita pelo schema", async () => {
    expect(ASSIGNABLE_ROLES).not.toContain("production");
    expect(isAssignable("production")).toBe(false);
    expect(isAssignable("estimator")).toBe(true);
    expect(isAssignable("qualquer")).toBe(false);
    await expect(userInviteSchema.isValid({ email: "a@b.com", role: "production" })).resolves.toBe(false);
    await expect(userInviteSchema.isValid({ email: "a@b.com", role: "estimator" })).resolves.toBe(true);
  });
  it("mapeia os erros de usuários para mensagens em português", () => {
    const cases: Array<[number, string, string]> = [
      [409, "EMAIL_ALREADY_IN_USE", "já está em uso"],
      [409, "USER_DEACTIVATED", "desativado"],
      [409, "LAST_ADMINISTRATOR", "Administrador da empresa ativo"],
      [403, "FORBIDDEN", "não tem permissão"],
    ];
    for (const [status, code, text] of cases) expect(messageForError(new ApiError(status, { code }))).toContain(text);
  });
  it("desativar a si mesmo avisa que a sessão será encerrada; outro usuário não", () => {
    expect(deactivationWarning(ana, "u1")).toContain("sua sessão será encerrada");
    expect(deactivationWarning(bia, "u1")).not.toContain("sessão será encerrada");
    expect(deactivationWarning(bia, "u1")).toContain("Bia");
    expect(deactivationWarning(ana, undefined)).not.toContain("sessão será encerrada");
  });
});

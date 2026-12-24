import { describe, expect, it } from "vitest";
import { ApiError, messageForError } from "@/lib/api/errors";
import { qk } from "@/lib/query/keys";
import { shouldRefreshMe, unauthenticatedRedirect } from "@/lib/query/session-errors";

const e401 = new ApiError(401, { code: "UNAUTHENTICATED" });
const e403 = new ApiError(403, { code: "FORBIDDEN" });

describe("unauthenticatedRedirect (handleUnauthenticated)", () => {
  it("401 em página da empresa vai para /entrar?next=<página atual>", () => {
    expect(unauthenticatedRedirect(e401, { pathname: "/usuarios", search: "?p=2" })).toBe("/entrar?next=%2Fusuarios%3Fp%3D2");
  });
  it("401 em página da plataforma vai para /login", () => {
    expect(unauthenticatedRedirect(e401, { pathname: "/empresas", search: "" })).toBe("/login");
  });
  it("não redireciona nas telas de login nem para outros erros", () => {
    expect(unauthenticatedRedirect(e401, { pathname: "/entrar", search: "" })).toBeNull();
    expect(unauthenticatedRedirect(e401, { pathname: "/login", search: "" })).toBeNull();
    expect(unauthenticatedRedirect(e403, { pathname: "/usuarios", search: "" })).toBeNull();
    expect(unauthenticatedRedirect(new Error("x"), { pathname: "/usuarios", search: "" })).toBeNull();
  });
});

describe("shouldRefreshMe", () => {
  it("403 na área da empresa invalida qk.me, exceto na própria query me", () => {
    expect(shouldRefreshMe(e403, "/usuarios", qk.users)).toBe(true);
    expect(shouldRefreshMe(e403, "/usuarios")).toBe(true);
    expect(shouldRefreshMe(e403, "/usuarios", qk.me)).toBe(false);
  });
  it("ignora outras áreas e outros status", () => {
    expect(shouldRefreshMe(e403, "/empresas", qk.users)).toBe(false);
    expect(shouldRefreshMe(e401, "/usuarios", qk.users)).toBe(false);
  });
});

describe("mensagem de 403", () => {
  it("FORBIDDEN orienta falar com o administrador; INVALID_ORIGIN tem texto próprio", () => {
    expect(messageForError(e403)).toContain("Fale com o administrador");
    const origin = messageForError(new ApiError(403, { code: "INVALID_ORIGIN" }));
    expect(origin).not.toContain("administrador");
    expect(origin).toContain("origem");
  });
});

import { describe, expect, it } from "vitest";
import { isCompanyPath, loginUrlFor, safeCompanyNext, safeInternalPath } from "@/lib/auth/redirect";

describe("safeInternalPath", () => {
  it("accepts internal paths with query", () => {
    expect(safeInternalPath("/orcamentos")).toBe("/orcamentos");
    expect(safeInternalPath("/usuarios?page=2")).toBe("/usuarios?page=2");
  });
  it.each([
    "//evil.com",
    "///evil.com",
    "https://evil.com",
    "http://evil.com/x",
    "javascript:alert(1)",
    "/\\evil.com",
    "\\\\evil.com",
    "evil.com",
    "",
    "/ok\nHeader: x",
    "/\t/evil.com",
  ])("rejects %j", (value) => {
    expect(safeInternalPath(value)).toBe("/painel");
  });
  it("rejects non-strings and login loops", () => {
    expect(safeInternalPath(undefined)).toBe("/painel");
    expect(safeInternalPath(["/a"])).toBe("/painel");
    expect(safeInternalPath("/entrar?next=/x")).toBe("/painel");
  });
});

describe("loginUrlFor", () => {
  it("sends company pages to /entrar keeping the page", () => {
    expect(loginUrlFor("/usuarios", "?p=1")).toBe("/entrar?next=%2Fusuarios%3Fp%3D1");
    expect(loginUrlFor("/orcamentos")).toBe("/entrar?next=%2Forcamentos");
    expect(loginUrlFor("/precos-materiais")).toBe("/entrar?next=%2Fprecos-materiais");
  });
  it("keeps platform pages on /login", () => {
    expect(loginUrlFor("/empresas")).toBe("/login");
    expect(loginUrlFor("/")).toBe("/login");
  });
  it("detects company paths by segment", () => {
    expect(isCompanyPath("/painel")).toBe(true);
    expect(isCompanyPath("/usuarios/abc")).toBe(true);
    expect(isCompanyPath("/orcamentos")).toBe(true);
    expect(isCompanyPath("/precos-materiais")).toBe(true);
    expect(isCompanyPath("/materiais")).toBe(false);
    expect(isCompanyPath("/painelx")).toBe(false);
  });
});

describe("safeCompanyNext", () => {
  it("aceita só páginas da empresa", () => {
    expect(safeCompanyNext("/usuarios?p=2")).toBe("/usuarios?p=2");
    expect(safeCompanyNext("/minha-conta")).toBe("/minha-conta");
    expect(safeCompanyNext("/orcamentos")).toBe("/orcamentos");
  });
  it("páginas da plataforma ou desconhecidas caem em /painel", () => {
    expect(safeCompanyNext("/empresas")).toBe("/painel");
    expect(safeCompanyNext("/")).toBe("/painel");
    expect(safeCompanyNext("/painelx")).toBe("/painel");
    expect(safeCompanyNext("//evil.com")).toBe("/painel");
    expect(safeCompanyNext(undefined)).toBe("/painel");
  });
});

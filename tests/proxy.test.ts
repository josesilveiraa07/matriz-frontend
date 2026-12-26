import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";
import { isRestoredFromCache } from "@/components/shell/bfcache-guard";

const req = (path: string, cookie?: string) =>
  new NextRequest(`http://app.test${path}`, { headers: cookie ? { cookie } : {} });

describe("proxy", () => {
  it("páginas da empresa com sessão recebem Cache-Control: no-store", () => {
    const res = proxy(req("/usuarios", "matriz_company_session=t"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
  it("sem sessão da empresa redireciona para /entrar com next", () => {
    const res = proxy(req("/usuarios?p=1"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/entrar?next=%2Fusuarios%3Fp%3D1");
  });
  it("sem sessão, /orcamentos leva ao login e volta depois", () => {
    const res = proxy(req("/orcamentos"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/entrar?next=%2Forcamentos");
  });
  it("com sessão da empresa, /orcamentos recebe Cache-Control: no-store", () => {
    const res = proxy(req("/orcamentos", "matriz_company_session=t"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
  it("sem sessão da empresa, /precos-materiais leva ao /entrar e volta depois", () => {
    const res = proxy(req("/precos-materiais"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/entrar?next=%2Fprecos-materiais");
  });
  it("com sessão da empresa, /precos-materiais recebe Cache-Control: no-store", () => {
    const res = proxy(req("/precos-materiais", "matriz_company_session=t"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
  it("a sessão da plataforma não abre a área da empresa", () => {
    expect(proxy(req("/painel", "matriz_session=t")).status).toBe(307);
  });
});

describe("bfcache", () => {
  it("só recarrega quando a página veio do cache de voltar/avançar", () => {
    expect(isRestoredFromCache({ persisted: true })).toBe(true);
    expect(isRestoredFromCache({ persisted: false })).toBe(false);
  });
});

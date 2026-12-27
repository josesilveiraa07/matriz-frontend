import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMPANY_SESSION_COOKIE } from "@/lib/auth/constants";
import { isSameOrigin } from "@/lib/server/proxy";
import { jsonResponse, makeRequest } from "./helpers";
import { DELETE, GET, POST, PUT } from "@/app/api/empresa/[...path]/route";
import { POST as logout } from "@/app/api/empresa/logout/route";

let cookieToken: string | undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "matriz_company_session" && cookieToken ? { name, value: cookieToken } : undefined),
  }),
}));

const fetchMock = vi.fn();
beforeEach(() => {
  process.env.MATRIZ_API_URL = "http://api.test/api/v1";
  cookieToken = "TOKEN";
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValue(jsonResponse(200, { data: {} }));
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const UUID = "123e4567-e89b-12d3-a456-426614174000";
type Handler = typeof GET;
const call = (handler: Handler, method: string, path: string, opts: { origin?: string | null } = {}) =>
  handler(makeRequest(`/api/empresa/${path}`, { method, body: method === "GET" ? undefined : "{}", ...opts }), {
    params: Promise.resolve({ path: path.split("/") }),
  } as never);

describe("allow-list /api/empresa", () => {
  it.each([
    [GET, "GET", "me"],
    [PUT, "PUT", "me/password"],
    [GET, "GET", "users"],
    [POST, "POST", "users/invitations"],
    [PUT, "PUT", `users/${UUID}/role`],
    [POST, "POST", `users/${UUID}/deactivation`],
    [DELETE, "DELETE", `users/${UUID}/deactivation`],
    [GET, "GET", "materials"],
    [PUT, "PUT", `materials/${UUID}/price`],
    [DELETE, "DELETE", `materials/${UUID}/price`],
  ])("permite %#: %s %s", async (handler, method, path) => {
    const res = await call(handler, method, path);
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`http://api.test/api/v1/${path}`);
    expect(fetchMock.mock.calls[0]?.[1].headers.Authorization).toBe("Bearer TOKEN");
  });

  it.each([
    [POST, "POST", "me"],
    [GET, "GET", `users/${UUID}/role`],
    [DELETE, "DELETE", "users"],
    [GET, "GET", "users/../me/password"],
    [GET, "GET", "me/../users"],
    [GET, "GET", "users/%2e%2e/me"],
    [PUT, "PUT", "users/not-a-uuid/role"],
    [PUT, "PUT", `users/${UUID}/role/extra`],
    [POST, "POST", `users/${UUID}x/deactivation`],
    [GET, "GET", "platform/companies"],
    [GET, "GET", "logout"],
    [POST, "POST", "weight-requests"],
    [POST, "POST", "materials"],
    [PUT, "PUT", "materials"],
    [GET, "GET", `materials/${UUID}/price`],
    [POST, "POST", `materials/${UUID}/price`],
    [PUT, "PUT", `materials/${UUID}`],
    [PUT, "PUT", "materials/not-a-uuid/price"],
    [PUT, "PUT", `materials/${UUID}/price/extra`],
    [DELETE, "DELETE", `materials/${UUID}x/price`],
    [PUT, "PUT", "materials/%2e%2e/price"],
    [GET, "GET", "platform/materials"],
    [GET, "GET", "material-prices"],
  ])("responde 404 e não chama a API %#: %s %s", async (handler, method, path) => {
    const res = await call(handler, method, path);
    expect(res.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sem cookie responde 401; 401 da API apaga o cookie", async () => {
    cookieToken = undefined;
    expect((await call(GET, "GET", "me")).status).toBe(401);
    cookieToken = "TOKEN";
    fetchMock.mockResolvedValue(jsonResponse(401, { error: { code: "UNAUTHENTICATED" } }));
    const res = await call(GET, "GET", "me");
    expect(res.status).toBe(401);
    expect(res.cookies.get(COMPANY_SESSION_COOKIE)?.value).toBe("");
  });

  it("mutação de outra origem => INVALID_ORIGIN", async () => {
    const res = await call(POST, "POST", "users/invitations", { origin: "http://evil.test" });
    expect(res.status).toBe(403);
    expect((await res.json()).error.code).toBe("INVALID_ORIGIN");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("isSameOrigin", () => {
  it("GET sempre passa; mutação exige Origin igual ao Host", () => {
    expect(isSameOrigin(makeRequest("/x", { method: "GET", origin: null }))).toBe(true);
    expect(isSameOrigin(makeRequest("/x", { method: "POST" }))).toBe(true);
    expect(isSameOrigin(makeRequest("/x", { method: "POST", origin: null }))).toBe(false);
    expect(isSameOrigin(makeRequest("/x", { method: "DELETE", origin: "http://evil.test" }))).toBe(false);
    expect(isSameOrigin(makeRequest("/x", { method: "PUT", origin: "not a url" }))).toBe(false);
  });
});

describe("logout da empresa", () => {
  const post = (origin?: string | null) => logout(makeRequest("/api/empresa/logout", { method: "POST", origin }));

  it("revoga no backend e apaga o cookie", async () => {
    const res = await post();
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/api/v1/logout");
    expect(fetchMock.mock.calls[0]?.[1].headers.Authorization).toBe("Bearer TOKEN");
    expect(await res.json()).toEqual({ ok: true, revoked: true });
    expect(res.cookies.get(COMPANY_SESSION_COOKIE)?.value).toBe("");
  });

  it("com a API fora do ar apaga o cookie, registra erro sem o token e responde revoked=false", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error("ECONNREFUSED"));
    const res = await post();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, revoked: false });
    expect(res.cookies.get(COMPANY_SESSION_COOKIE)?.value).toBe("");
    expect(spy).toHaveBeenCalled();
    expect(JSON.stringify(spy.mock.calls)).not.toContain("TOKEN");
  });

  it("API recusando a revogação também gera revoked=false com cookie apagado", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValue(jsonResponse(500, {}));
    const res = await post();
    expect(await res.json()).toEqual({ ok: true, revoked: false });
    expect(res.cookies.get(COMPANY_SESSION_COOKIE)?.value).toBe("");
  });

  it("origem inválida não toca em nada", async () => {
    const res = await post("http://evil.test");
    expect(res.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

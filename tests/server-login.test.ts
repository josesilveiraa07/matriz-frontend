import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loginAndSetCookie } from "@/lib/server/login";
import { COMPANY_SESSION_COOKIE, PLATFORM_SESSION_COOKIE } from "@/lib/auth/constants";
import { jsonResponse, makeRequest } from "./helpers";

const fetchMock = vi.fn();

beforeEach(() => {
  process.env.MATRIZ_API_URL = "http://api.test/api/v1/";
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

const login = (over: { origin?: string | null } = {}) =>
  makeRequest("/api/empresa/login", { method: "POST", body: '{"email":"a@b.c","password":"x"}', ...over });

describe("loginAndSetCookie", () => {
  it("define cookie httpOnly e NUNCA devolve o token no corpo", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: { token: "SECRET-TOKEN", expires_at: "2099-01-01T00:00:00Z" } }));
    const res = await loginAndSetCookie(login(), "/login", "company");
    expect(res.status).toBe(200);
    const cookie = res.cookies.get(COMPANY_SESSION_COOKIE);
    expect(cookie?.value).toBe("SECRET-TOKEN");
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe("strict");
    const text = await res.text();
    expect(text).not.toContain("SECRET-TOKEN");
    expect(JSON.parse(text)).toEqual({ data: { expires_at: "2099-01-01T00:00:00Z" } });
    expect(res.cookies.get(PLATFORM_SESSION_COOKIE)).toBeUndefined();
  });

  it("repassa INVALID_CREDENTIALS sem criar cookie", async () => {
    fetchMock.mockResolvedValue(jsonResponse(401, { error: { code: "INVALID_CREDENTIALS" } }));
    const res = await loginAndSetCookie(login(), "/login", "company");
    expect(res.status).toBe(401);
    expect((await res.json()).error.code).toBe("INVALID_CREDENTIALS");
    expect(res.cookies.get(COMPANY_SESSION_COOKIE)).toBeUndefined();
  });

  it("repassa 429 sem criar cookie", async () => {
    fetchMock.mockResolvedValue(jsonResponse(429, { error: { code: "TOO_MANY_REQUESTS" } }));
    const res = await loginAndSetCookie(login(), "/login", "company");
    expect(res.status).toBe(429);
    expect((await res.json()).error.code).toBe("TOO_MANY_REQUESTS");
    expect(res.cookies.get(COMPANY_SESSION_COOKIE)).toBeUndefined();
  });

  it("origem inválida usa INVALID_ORIGIN (não FORBIDDEN) e não chama a API", async () => {
    const res = await loginAndSetCookie(login({ origin: "http://evil.test" }), "/login", "company");
    expect(res.status).toBe(403);
    expect((await res.json()).error.code).toBe("INVALID_ORIGIN");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("API fora do ar vira 502 e resposta sem token vira BAD_UPSTREAM", async () => {
    fetchMock.mockRejectedValueOnce(new Error("down"));
    expect((await loginAndSetCookie(login(), "/login", "company")).status).toBe(502);
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { data: {} }));
    const res = await loginAndSetCookie(login(), "/login", "company");
    expect((await res.json()).error.code).toBe("BAD_UPSTREAM");
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLATFORM_SESSION_COOKIE } from "@/lib/auth/constants";
import { jsonResponse, makeRequest } from "./helpers";
import { DELETE, GET, POST, PUT } from "@/app/api/platform/[...path]/route";

let cookieToken: string | undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "matriz_session" && cookieToken ? { name, value: cookieToken } : undefined),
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
  handler(makeRequest(`/api/platform/${path}`, { method, body: method === "GET" ? undefined : "{}", ...opts }), {
    params: Promise.resolve({ path: path.split("/") }),
  } as never);

describe("allow-list /api/platform", () => {
  it.each([
    [GET, "GET", "companies"],
    [POST, "POST", "companies"],
    [POST, "POST", `companies/${UUID}/invitations`],
    [DELETE, "DELETE", `invitations/${UUID}`],
    [GET, "GET", "materials"],
    [POST, "POST", "materials"],
    [PUT, "PUT", `materials/${UUID}`],
    [POST, "POST", `materials/${UUID}/deactivation`],
    [POST, "POST", `materials/${UUID}/reactivation`],
  ])("permite %#: %s %s", async (handler, method, path) => {
    const res = await call(handler, method, path);
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`http://api.test/api/v1/platform/${path}`);
    expect(fetchMock.mock.calls[0]?.[1].headers.Authorization).toBe("Bearer TOKEN");
  });

  it.each([
    [DELETE, "DELETE", `materials/${UUID}`],
    [DELETE, "DELETE", `materials/${UUID}/deactivation`],
    [DELETE, "DELETE", "materials"],
    [PUT, "PUT", "materials"],
    [PUT, "PUT", `materials/${UUID}/deactivation`],
    [GET, "GET", `materials/${UUID}`],
    [POST, "POST", `materials/${UUID}`],
    [PUT, "PUT", "materials/not-a-uuid"],
    [PUT, "PUT", `materials/${UUID}x`],
    [PUT, "PUT", `materials/${UUID}/extra`],
    [POST, "POST", `materials/${UUID}/extra`],
    [GET, "GET", "materials/../companies/extra"],
    [GET, "GET", "materials/%2e%2e/login"],
    [PUT, "PUT", "companies"],
    [POST, "POST", "login"],
    [GET, "GET", "material-prices"],
  ])("responde 404 e não chama a API %#: %s %s", async (handler, method, path) => {
    const res = await call(handler, method, path);
    expect(res.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sem cookie da plataforma responde 401 e não chama a API", async () => {
    cookieToken = undefined;
    const res = await call(GET, "GET", "materials");
    expect(res.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("401 da API apaga o cookie da plataforma", async () => {
    fetchMock.mockResolvedValue(jsonResponse(401, { error: { code: "UNAUTHENTICATED" } }));
    const res = await call(GET, "GET", "materials");
    expect(res.status).toBe(401);
    expect(res.cookies.get(PLATFORM_SESSION_COOKIE)?.value).toBe("");
  });

  it("repassa o erro da API sem alterar o status", async () => {
    fetchMock.mockResolvedValue(jsonResponse(422, { error: { code: "VALIDATION_FAILED", details: { key: ["UNIQUE"] } } }));
    const res = await call(POST, "POST", "materials");
    expect(res.status).toBe(422);
    expect((await res.json()).error.details.key).toEqual(["UNIQUE"]);
  });

  it("mutação de outra origem => INVALID_ORIGIN", async () => {
    const res = await call(PUT, "PUT", `materials/${UUID}`, { origin: "http://evil.test" });
    expect(res.status).toBe(403);
    expect((await res.json()).error.code).toBe("INVALID_ORIGIN");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

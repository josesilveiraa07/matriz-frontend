import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { COMPANY_SESSION_COOKIE } from "@/lib/auth/constants";
import { jsonResponse, HOST } from "./helpers";
import { POST } from "@/app/api/empresa/weight-requests/route";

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
  fetchMock.mockResolvedValue(
    jsonResponse(202, { data: { uuid: "req-1", file_name: "peca.x_t", email: "ana@alfa.com.br" } }),
  );
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function makeMultipartRequest(opts: { origin?: string | null; fileName?: string } = {}) {
  const form = new FormData();
  form.append("file", new File(["solid"], opts.fileName ?? "peca.x_t"));
  const headers: Record<string, string> = { host: HOST };
  const origin = opts.origin === undefined ? `http://${HOST}` : opts.origin;
  if (origin) headers.origin = origin;
  return new NextRequest(`http://${HOST}/api/empresa/weight-requests`, {
    method: "POST",
    headers,
    body: form,
  });
}

describe("POST /api/empresa/weight-requests", () => {
  it("encaminha o arquivo para /weight-requests com o token da sessão", async () => {
    const res = await POST(makeMultipartRequest());
    expect(res.status).toBe(202);
    expect(await res.json()).toEqual({
      data: { uuid: "req-1", file_name: "peca.x_t", email: "ana@alfa.com.br" },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/api/v1/weight-requests");
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer TOKEN");
    expect((init.headers as Record<string, string>)["Content-Type"]).toBeUndefined();
    expect(init.body).toBeInstanceOf(FormData);
    const forwarded = init.body as FormData;
    const file = forwarded.get("file");
    expect(file).toBeInstanceOf(File);
    expect((file as File).name).toBe("peca.x_t");
  });

  it("origem diferente responde INVALID_ORIGIN e não chama a API", async () => {
    const res = await POST(makeMultipartRequest({ origin: "http://evil.test" }));
    expect(res.status).toBe(403);
    expect((await res.json()).error.code).toBe("INVALID_ORIGIN");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sem cookie responde 401 e não chama a API", async () => {
    cookieToken = undefined;
    const res = await POST(makeMultipartRequest());
    expect(res.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("401 da API apaga o cookie da empresa", async () => {
    fetchMock.mockResolvedValue(jsonResponse(401, { error: { code: "UNAUTHENTICATED" } }));
    const res = await POST(makeMultipartRequest());
    expect(res.status).toBe(401);
    expect(res.cookies.get(COMPANY_SESSION_COOKIE)?.value).toBe("");
  });

  it("relaya o status e o corpo de recusa da API", async () => {
    fetchMock.mockResolvedValue(jsonResponse(422, { error: { code: "VALIDATION_FAILED" } }));
    const res = await POST(makeMultipartRequest());
    expect(res.status).toBe(422);
    expect((await res.json()).error.code).toBe("VALIDATION_FAILED");
  });

  it("corpo que não é multipart responde 400 e não chama a API", async () => {
    const res = await POST(
      new NextRequest(`http://${HOST}/api/empresa/weight-requests`, {
        method: "POST",
        headers: { host: HOST, origin: `http://${HOST}`, "content-type": "application/json" },
        body: JSON.stringify({ file: "peca.x_t" }),
      }),
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error.code).toBe("INVALID_BODY");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falha ao chamar a API responde 502", async () => {
    fetchMock.mockRejectedValue(new Error("ECONNREFUSED"));
    const res = await POST(makeMultipartRequest());
    expect(res.status).toBe(502);
    expect((await res.json()).error.code).toBe("UPSTREAM_UNAVAILABLE");
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "@/lib/api/client";
import { jsonResponse } from "./helpers";

const fetchMock = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValue(jsonResponse(202, { data: { uuid: "req-1", email: "ana@alfa.com.br" } }));
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("apiFetch", () => {
  it("envia FormData sem forçar Content-Type JSON", async () => {
    const form = new FormData();
    form.append("file", new File(["solid"], "peca.x_t"));

    const data = await apiFetch<{ uuid: string; email: string }>("/empresa/weight-requests", {
      method: "POST",
      body: form,
    });

    expect(data).toEqual({ uuid: "req-1", email: "ana@alfa.com.br" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/empresa/weight-requests");
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(init.body).toBe(form);
    const headers = init.headers as Record<string, string>;
    expect(headers.Accept).toBe("application/json");
    expect(headers["Content-Type"]).toBeUndefined();
  });

  it("continua enviando JSON quando o corpo não é FormData", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: { ok: true } }));
    await apiFetch("/empresa/users/invitations", { method: "POST", body: { email: "ana@alfa.com.br" } });
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(init.body).toBe(JSON.stringify({ email: "ana@alfa.com.br" }));
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe("application/json");
  });
});

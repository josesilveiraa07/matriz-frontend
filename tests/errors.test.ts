import { describe, expect, it } from "vitest";
import { ApiError, fieldErrors, messageForError } from "@/lib/api/errors";

describe("ApiError helpers", () => {
  const err = new ApiError(422, {
    code: "VALIDATION_FAILED",
    message: "x",
    details: { email: ["REQUIRED"] },
    request_id: "abc",
  });
  it("maps field codes to pt-BR", () => {
    expect(fieldErrors(err)).toEqual({ email: "Campo obrigatório." });
  });
  it("maps known codes and keeps request id", () => {
    expect(messageForError(err)).toBe("Alguns campos precisam de ajustes.");
    expect(err.requestId).toBe("abc");
  });
  it("falls back for unknown errors", () => {
    expect(messageForError(new Error("boom"))).toContain("Algo deu errado");
  });
});

describe("mensagens de autenticação", () => {
  it("credenciais inválidas não revelam se o e-mail existe", () => {
    const m = messageForError(new ApiError(401, { code: "INVALID_CREDENTIALS", message: "x" }));
    expect(m).toBe("E-mail ou senha incorretos.");
  });
  it("429 e 403 têm mensagens claras", () => {
    expect(messageForError(new ApiError(429, { code: "TOO_MANY_REQUESTS" }))).toContain("Muitas tentativas");
    const forbidden = new ApiError(403, { code: "FORBIDDEN" });
    expect(forbidden.isForbidden).toBe(true);
    expect(messageForError(forbidden)).toContain("não tem permissão");
  });
});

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

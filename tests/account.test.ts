import { describe, expect, it } from "vitest";
import { changePasswordSchema, describePasswordFailure, EMPTY_PASSWORD_VALUES } from "@/features/account/logic";
import { ApiError } from "@/lib/api/errors";

const valid = { current_password: "antiga", new_password: "novasenha10", confirm: "novasenha10" };

describe("troca da própria senha", () => {
  it("aceita dados válidos", async () => {
    await expect(changePasswordSchema.isValid(valid)).resolves.toBe(true);
  });
  it("exige mínimo de 10 caracteres na nova senha", async () => {
    await expect(changePasswordSchema.isValid({ ...valid, new_password: "123456789", confirm: "123456789" })).resolves.toBe(false);
    await expect(changePasswordSchema.isValid({ ...valid, new_password: "1234567890", confirm: "1234567890" })).resolves.toBe(true);
  });
  it("exige confirmação igual", async () => {
    await expect(changePasswordSchema.isValid({ ...valid, confirm: "outra-senha-10" })).resolves.toBe(false);
  });
  it("exige senha atual", async () => {
    await expect(changePasswordSchema.isValid({ ...valid, current_password: "" })).resolves.toBe(false);
    await expect(changePasswordSchema.isValid(EMPTY_PASSWORD_VALUES)).resolves.toBe(false);
  });
  it("senha atual errada aparece no campo da senha atual", () => {
    const err = new ApiError(422, { code: "VALIDATION_FAILED", details: { current_password: ["INCORRECT_CURRENT_PASSWORD"] } });
    const out = describePasswordFailure(err, "geral");
    expect(out.fields.current_password).toContain("incorreta");
    expect(out.message).toBeNull();
  });
  it("senha curta aparece no campo da nova senha", () => {
    const err = new ApiError(422, { code: "VALIDATION_FAILED", details: { new_password: ["MIN"] } });
    const out = describePasswordFailure(err, "geral");
    expect(out.fields.new_password).toContain("10 caracteres");
    expect(out.fields.current_password).toBeUndefined();
  });
  it("falha de rede vira mensagem geral", () => {
    const out = describePasswordFailure(new ApiError(0, { code: "NETWORK" }), "Sem conexão");
    expect(out).toEqual({ fields: {}, message: "Sem conexão" });
  });
});

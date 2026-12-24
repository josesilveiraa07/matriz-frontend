import { describe, expect, it } from "vitest";
import { isValidCnpj, maskCnpj } from "@/lib/cnpj";

describe("cnpj", () => {
  it("masks progressively", () => {
    expect(maskCnpj("11222333000181")).toBe("11.222.333/0001-81");
    expect(maskCnpj("1122")).toBe("11.22");
  });
  it("validates check digits", () => {
    expect(isValidCnpj("11.222.333/0001-81")).toBe(true);
    expect(isValidCnpj("11.222.333/0001-82")).toBe(false);
    expect(isValidCnpj("11111111111111")).toBe(false);
  });
});

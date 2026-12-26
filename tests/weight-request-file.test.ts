import { describe, expect, it } from "vitest";
import { validateWeightRequestFile } from "@/features/orcamentos/weight-request-file";

const MAX_BYTES = 100 * 1024 * 1024;

function file(name: string, size: number) {
  return { name, size };
}

describe("validateWeightRequestFile", () => {
  it.each(["peca.x_t", "peca.step", "peca.stp", "PECA.X_T", "PECA.STEP", "PECA.STP"])(
    "aceita %s",
    (name) => {
      expect(validateWeightRequestFile(file(name, 1))).toEqual({ ok: true });
    },
  );

  it.each(["peca.pdf", "peca.igs", "peca.xt", "peca", "peca.x_t.bak"])(
    "recusa extensão não aceita: %s",
    (name) => {
      expect(validateWeightRequestFile(file(name, 1))).toEqual({ ok: false, reason: "extension" });
    },
  );

  it("recusa arquivo vazio", () => {
    expect(validateWeightRequestFile(file("peca.x_t", 0))).toEqual({ ok: false, reason: "empty" });
  });

  it("aceita o limite exato de 100 MB", () => {
    expect(validateWeightRequestFile(file("peca.step", MAX_BYTES))).toEqual({ ok: true });
  });

  it("recusa arquivo acima de 100 MB", () => {
    expect(validateWeightRequestFile(file("peca.stp", MAX_BYTES + 1))).toEqual({
      ok: false,
      reason: "too_large",
    });
  });
});

import { describe, expect, it } from "vitest";
import {
  ACCEPTED_EXTENSIONS,
  MAX_FILE_BYTES,
  messageForRejectedFile,
  validateWeightRequestFile,
  weightRequestFileHint,
} from "@/features/orcamentos/weight-request-file";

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

describe("textos de formato e tamanho", () => {
  it("o texto de ajuda cita as extensões e o limite das constantes", () => {
    const hint = weightRequestFileHint();
    for (const ext of ACCEPTED_EXTENSIONS) expect(hint).toContain(ext);
    expect(hint).toContain(`${MAX_FILE_BYTES / (1024 * 1024)} MB`);
  });

  it("as mensagens de recusa citam as extensões e o limite das constantes", () => {
    const extension = messageForRejectedFile("extension");
    for (const ext of ACCEPTED_EXTENSIONS) expect(extension).toContain(ext);
    expect(messageForRejectedFile("too_large")).toContain(`${MAX_FILE_BYTES / (1024 * 1024)} MB`);
  });
});

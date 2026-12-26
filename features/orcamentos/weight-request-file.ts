import { ApiError, messageForError } from "@/lib/api/errors";

export const ACCEPTED_EXTENSIONS = [".x_t", ".step", ".stp"] as const;
export const MAX_FILE_BYTES = 100 * 1024 * 1024;
export const FILE_INPUT_ACCEPT = ACCEPTED_EXTENSIONS.join(",");

export function formatAcceptedExtensions(): string {
  const items = [...ACCEPTED_EXTENSIONS];
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
}

export function formatMaxFileMegabytes(): string {
  return `${MAX_FILE_BYTES / (1024 * 1024)} MB`;
}

export function weightRequestFileHint(): string {
  return `Formatos aceitos: ${formatAcceptedExtensions()}. Tamanho máximo: ${formatMaxFileMegabytes()}.`;
}

export type WeightRequestFileRejection = "extension" | "empty" | "too_large";

export type WeightRequestFileValidation =
  | { ok: true }
  | { ok: false; reason: WeightRequestFileRejection };

export function validateWeightRequestFile(file: { name: string; size: number }): WeightRequestFileValidation {
  const name = file.name.toLowerCase();
  const accepted = ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!accepted) return { ok: false, reason: "extension" };
  if (file.size === 0) return { ok: false, reason: "empty" };
  if (file.size > MAX_FILE_BYTES) return { ok: false, reason: "too_large" };
  return { ok: true };
}

export function messageForRejectedFile(reason: WeightRequestFileRejection): string {
  switch (reason) {
    case "extension":
      return `Este arquivo não é aceito. Envie um arquivo ${formatAcceptedExtensions()}.`;
    case "empty":
      return "O arquivo está vazio. Escolha outro arquivo.";
    case "too_large":
      return `O arquivo passa de ${formatMaxFileMegabytes()}. Envie um arquivo menor.`;
    default: {
      const unreachable: never = reason;
      return unreachable;
    }
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace(".", ",")} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

export function messageForWeightRequestFailure(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 422) {
      return "O arquivo foi recusado. Confira o formato e o tamanho e tente de novo.";
    }
    if (error.status === 429) {
      return "Você atingiu o limite de 10 Requisições de peso por hora. Tente mais tarde.";
    }
    if (error.status === 0) return error.message;
  }
  return messageForError(error);
}

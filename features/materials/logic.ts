import * as Yup from "yup";
import { ApiError, fieldErrors } from "@/lib/api/errors";
import type { Material } from "@/lib/api/types";

/** Same limits as the API (`CreateMaterialRequest`): the column stores up to 2 decimal places. */
export const MAX_DENSITY_KG_M3 = 100000;
const MAX_KEY_LENGTH = 50;
const KEY_PATTERN = /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/;

export interface MaterialFormValues {
  name: string;
  key: string;
  density: string;
}

export type MaterialEditValues = Omit<MaterialFormValues, "key">;

export interface MaterialCreatePayload {
  key: string;
  name: string;
  density_kg_m3: number;
}

export type MaterialEditPayload = Omit<MaterialCreatePayload, "key">;

export type MaterialDialog =
  | { kind: "create" }
  | { kind: "edit"; material: Material }
  | { kind: "deactivate"; material: Material };

/**
 * Reads the density as the user types it in Portuguese: "7850", "7.850", "7850,5" or "7.850,25".
 * Returns `null` unless it is a number greater than zero, with up to 2 decimal places, within the limit.
 */
export function parseDensity(text: string): number | null {
  const raw = text.trim();
  if (!/^\d[\d.,]*$/.test(raw)) return null;

  let normalized: string;
  if (raw.includes(",")) {
    const parts = raw.split(",");
    const [integer, decimals] = parts;
    if (parts.length !== 2 || integer === undefined || decimals === undefined) return null;
    if (!/^\d+$/.test(integer) && !/^\d{1,3}(\.\d{3})+$/.test(integer)) return null;
    normalized = `${integer.replaceAll(".", "")}.${decimals}`;
  } else if (/^\d{1,3}(\.\d{3})+$/.test(raw)) {
    normalized = raw.replaceAll(".", "");
  } else {
    normalized = raw;
  }

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const value = Number(normalized);
  return value > 0 && value <= MAX_DENSITY_KG_M3 ? value : null;
}

const densityFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

/** "7.850" or "8.500,5": the same format `parseDensity` reads back. */
export function formatDensity(value: number): string {
  return densityFormat.format(value);
}

const nameField = Yup.string().trim().required("Informe o nome.").max(255, "Máximo de 255 caracteres.");

const densityField = Yup.string()
  .trim()
  .required("Informe a densidade.")
  .test("density", "Informe um número maior que zero, com até 2 casas decimais (ex.: 7.850 ou 7850,5).", (value) =>
    parseDensity(value ?? "") !== null,
  );

export const materialCreateSchema = Yup.object({
  name: nameField,
  key: Yup.string()
    .trim()
    .required("Informe a chave.")
    .max(MAX_KEY_LENGTH, `Máximo de ${MAX_KEY_LENGTH} caracteres.`)
    .matches(KEY_PATTERN, "Use só minúsculas, números e sublinhado, começando por letra (ex.: ferro_fundido)."),
  density: densityField,
});

/** The key cannot be edited: it is not part of the edit form. */
export const materialEditSchema = Yup.object({
  name: nameField,
  density: densityField,
});

/** Throws when the density is invalid: the form schema rejects it first, so an invalid density never reaches the API. */
export function toEditPayload(values: MaterialEditValues): MaterialEditPayload {
  const density = parseDensity(values.density);
  if (density === null) throw new Error("Invalid density");
  return { name: values.name.trim(), density_kg_m3: density };
}

export function toCreatePayload(values: MaterialFormValues): MaterialCreatePayload {
  return { key: values.key.trim(), ...toEditPayload(values) };
}

export function sortMaterials(list: readonly Material[]): Material[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export function countByState(list: readonly Material[]): { active: number; deactivated: number } {
  const active = list.filter((m) => m.active).length;
  return { active, deactivated: list.length - active };
}

/** Confirmation text: a Material is never deleted, only deactivated. */
export function deactivationWarning(material: Material): string {
  return `${material.name} deixa de ser oferecido para novos cálculos. O histórico é mantido, e você pode reativar o material depois.`;
}

export function dialogTitle(dialog: MaterialDialog): string {
  switch (dialog.kind) {
    case "create":
      return "Novo material";
    case "edit":
      return "Editar material";
    case "deactivate":
      return "Desativar material";
    default: {
      const unreachable: never = dialog;
      return unreachable;
    }
  }
}

const FIELD_MESSAGES: Record<string, Record<string, string>> = {
  key: {
    UNIQUE: "Já existe um material com esta chave.",
    REGEX: "Use só minúsculas, números e sublinhado, começando por letra (ex.: ferro_fundido).",
    MAX: `Máximo de ${MAX_KEY_LENGTH} caracteres.`,
  },
  density: {
    GT: "A densidade deve ser maior que zero.",
    NUMERIC: "Informe a densidade como número.",
    DECIMAL: "Use no máximo 2 casas decimais.",
    MAX: "A densidade deve ser de até 100.000 kg/m³.",
  },
};

const FORM_FIELDS: Record<string, string> = { density_kg_m3: "density" };

/** API validation errors by form field (`density_kg_m3` becomes `density`). */
export function materialFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  const generic = fieldErrors(error);
  const out: Record<string, string> = {};
  for (const [apiField, codes] of Object.entries(error.details)) {
    const field = FORM_FIELDS[apiField] ?? apiField;
    const translated = FIELD_MESSAGES[field]?.[codes[0] ?? ""] ?? generic[apiField];
    if (translated) out[field] = translated;
  }
  return out;
}

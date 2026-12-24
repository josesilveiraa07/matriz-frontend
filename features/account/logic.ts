import * as Yup from "yup";
import { ApiError, fieldErrors } from "@/lib/api/errors";

export const MIN_PASSWORD_LENGTH = 10;
/** bcrypt ignora/recusa o que passa de 72 bytes; o limite é em bytes, não em caracteres. */
export const MAX_PASSWORD_BYTES = 72;

const encoder = new TextEncoder();

export function passwordByteLength(value: string): number {
  return encoder.encode(value).length;
}

export const changePasswordSchema = Yup.object({
  current_password: Yup.string().required("Informe a senha atual."),
  new_password: Yup.string()
    .required("Informe a nova senha.")
    .min(MIN_PASSWORD_LENGTH, `A nova senha deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres.`)
    .test(
      "max-bytes",
      `A nova senha deve ter no máximo ${MAX_PASSWORD_BYTES} bytes (acentos e emojis ocupam mais de um).`,
      (value) => passwordByteLength(value ?? "") <= MAX_PASSWORD_BYTES,
    ),
  confirm: Yup.string()
    .required("Confirme a nova senha.")
    .oneOf([Yup.ref("new_password")], "A confirmação não confere com a nova senha."),
});

export type ChangePasswordValues = Yup.InferType<typeof changePasswordSchema>;

export const EMPTY_PASSWORD_VALUES: ChangePasswordValues = { current_password: "", new_password: "", confirm: "" };

const PASSWORD_FIELD_MESSAGES: Record<string, Record<string, string>> = {
  current_password: { INCORRECT_CURRENT_PASSWORD: "A senha atual está incorreta." },
  new_password: { MIN: `A nova senha deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres.` },
};

const GENERIC_FIELD_MESSAGE = "Valor inválido.";

export interface PasswordFailure {
  /** Erros por campo (current_password / new_password), já em português. */
  fields: Record<string, string>;
  /** Mensagem geral, só quando nenhum campo pôde ser apontado. */
  message: string | null;
}

/** Converte a falha do PUT /me/password em erros por campo; fora isso, mensagem geral. */
export function describePasswordFailure(error: unknown, fallbackMessage: string): PasswordFailure {
  const fields: Record<string, string> = {};
  if (error instanceof ApiError) {
    const generic = fieldErrors(error);
    for (const field of ["current_password", "new_password"] as const) {
      const code = error.details[field]?.[0];
      if (!code) continue;
      fields[field] =
        PASSWORD_FIELD_MESSAGES[field]?.[code] ??
        (field === "new_password" ? "A nova senha não é válida." : (generic[field] ?? GENERIC_FIELD_MESSAGE));
    }
  }
  return { fields, message: Object.keys(fields).length > 0 ? null : fallbackMessage };
}

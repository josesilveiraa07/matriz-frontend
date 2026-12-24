import * as Yup from "yup";
import { isValidCnpj } from "@/lib/cnpj";

const email = Yup.string()
  .trim()
  .max(255, "Máximo de 255 caracteres.")
  .email("Informe um e-mail válido.");

export const loginSchema = Yup.object({
  email: email.required("Informe o e-mail."),
  password: Yup.string().required("Informe a senha."),
});

export const companySchema = Yup.object({
  name: Yup.string().trim().required("Informe o nome da empresa.").max(255, "Máximo de 255 caracteres."),
  cnpj: Yup.string()
    .required("Informe o CNPJ.")
    .test("cnpj", "CNPJ inválido.", (v) => isValidCnpj(v ?? "")),
  admin_email: email.optional(),
});

export const inviteSchema = Yup.object({
  email: email.required("Informe o e-mail."),
});

export const acceptInvitationSchema = Yup.object({
  name: Yup.string().trim().required("Informe seu nome.").max(255, "Máximo de 255 caracteres."),
  password: Yup.string()
    .required("Crie uma senha.")
    .min(8, "Mínimo de 8 caracteres.")
    .matches(/[A-Za-z]/, "Inclua ao menos uma letra.")
    .matches(/\d/, "Inclua ao menos um número."),
  confirm: Yup.string()
    .required("Confirme a senha.")
    .oneOf([Yup.ref("password")], "As senhas não conferem."),
});

export function passwordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 14) score++;
  return score as 0 | 1 | 2 | 3 | 4;
}

export const userInviteSchema = Yup.object({
  email: email.required("Informe o e-mail."),
  role: Yup.string().oneOf(["admin", "estimator"], "Escolha um perfil.").required("Escolha um perfil."),
});

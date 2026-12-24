import { ApiError } from "@/lib/api/errors";
import type { CompanyUser } from "@/lib/api/types";
import { isRole, type Role } from "@/lib/auth/roles";

/** Perfis que o Administrador da empresa pode atribuir no MVP (Produção fica de fora). */
export const ASSIGNABLE_ROLES: readonly Role[] = ["admin", "estimator"];

export function isAssignable(role: string): role is Role {
  return isRole(role) && ASSIGNABLE_ROLES.includes(role);
}

export function replaceUser(list: readonly CompanyUser[], updated: CompanyUser): CompanyUser[] {
  return list.map((u) => (u.uuid === updated.uuid ? updated : u));
}

export function findDeactivatedByEmail(list: readonly CompanyUser[], email: string): CompanyUser | undefined {
  const wanted = email.trim().toLowerCase();
  return list.find((u) => !u.active && u.email.toLowerCase() === wanted);
}

export type UserFailure =
  | { kind: "reactivate"; message: string; user: CompanyUser | null }
  | { kind: "message"; message: string };

/** Traduz falhas de convite/ação em estado de UI; USER_DEACTIVATED oferece reativar quando o usuário está na lista. */
export function describeUserFailure(
  error: unknown,
  message: string,
  context: { email?: string; users: readonly CompanyUser[] },
): UserFailure {
  if (error instanceof ApiError && error.code === "USER_DEACTIVATED") {
    const user = context.email ? (findDeactivatedByEmail(context.users, context.email) ?? null) : null;
    return { kind: "reactivate", message, user };
  }
  return { kind: "message", message };
}

/** Texto da confirmação de desativação; avisa quando o administrador desativa a si mesmo. */
export function deactivationWarning(user: CompanyUser, currentUserUuid: string | undefined): string {
  if (currentUserUuid !== undefined && user.uuid === currentUserUuid) {
    return "Você está desativando a si mesmo: sua sessão será encerrada imediatamente e você perderá o acesso ao sistema. Outro administrador poderá reativar sua conta.";
  }
  return `${user.name} perde o acesso ao sistema imediatamente. O histórico é mantido e você pode reativar o usuário depois.`;
}

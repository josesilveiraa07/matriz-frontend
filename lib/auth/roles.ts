export type Role = "admin" | "estimator" | "production";

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrador da empresa",
  estimator: "Orçamentista",
  production: "Produção",
};

export function isRole(value: unknown): value is Role {
  return value === "admin" || value === "estimator" || value === "production";
}

export function roleLabel(role: string): string {
  return isRole(role) ? ROLE_LABELS[role] : role;
}

export interface MenuEntry {
  key: "orcamentos" | "usuarios" | "configuracoes" | "lancamentos";
  href: string;
  label: string;
  roles: readonly Role[];
  /** false while the screen does not exist yet (shown disabled, "Em breve"). */
  available: boolean;
}

// Single source of truth for "what each profile may see". Flip `available`
// when the corresponding ticket ships (FER-39 usuários, etc.).
export const MENU: readonly MenuEntry[] = [
  { key: "orcamentos", href: "/orcamentos", label: "Orçamentos", roles: ["admin", "estimator"], available: false },
  { key: "usuarios", href: "/usuarios", label: "Usuários", roles: ["admin"], available: false },
  { key: "configuracoes", href: "/configuracoes", label: "Configurações", roles: ["admin"], available: false },
  { key: "lancamentos", href: "/lancamentos", label: "Lançamentos", roles: ["production"], available: false },
];

export function menuForRole(role: string): MenuEntry[] {
  if (!isRole(role)) return [];
  return MENU.filter((entry) => entry.roles.includes(role));
}

export function canAccess(role: string, allowed: readonly Role[]): boolean {
  return isRole(role) && allowed.includes(role);
}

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

/** ViewPrices in the API: who may read the Preço do material. */
export const PRICE_VIEW_ROLES: readonly Role[] = ["admin", "estimator"];

export interface MenuEntry {
  key: "orcamentos" | "precos-materiais" | "usuarios" | "configuracoes" | "lancamentos";
  href: string;
  label: string;
  roles: readonly Role[];
  /** false while the screen does not exist yet (shown disabled, "Em breve"). */
  available: boolean;
}

// Single source of truth for "what each profile may see". Flip `available`
// when the corresponding ticket ships (FER-39 usuários, etc.).
export const MENU: readonly MenuEntry[] = [
  { key: "orcamentos", href: "/orcamentos", label: "Orçamentos", roles: ["admin", "estimator"], available: true },
  { key: "precos-materiais", href: "/precos-materiais", label: "Preços de materiais", roles: PRICE_VIEW_ROLES, available: true },
  { key: "usuarios", href: "/usuarios", label: "Usuários", roles: ["admin"], available: true },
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

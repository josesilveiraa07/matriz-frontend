"use client";

import { LayoutDashboard, UserCog } from "lucide-react";
import { useCompanyLogout, useCurrentUser, useMenu } from "@/features/company-auth/hooks";
import { COMPANY_HOME_PATH } from "@/lib/auth/constants";
import { roleLabel } from "@/lib/auth/roles";
import { MENU_ICONS } from "./menu-icons";
import { NavShell, type NavItem } from "./nav-shell";

export function CompanySidebar() {
  const logout = useCompanyLogout();
  const { data: user } = useCurrentUser();
  const { menu } = useMenu();

  const items: NavItem[] = [
    { href: COMPANY_HOME_PATH, label: "Início", Icon: LayoutDashboard },
    ...menu.map((entry) => ({ href: entry.href, label: entry.label, Icon: MENU_ICONS[entry.key], soon: !entry.available })),
  ];

  return (
    <NavShell
      home={COMPANY_HOME_PATH}
      area="Área da empresa"
      items={items}
      secondary={[{ href: "/minha-conta", label: "Minha conta", Icon: UserCog }]}
      user={user ? { name: user.name, detail: roleLabel(user.role) } : undefined}
      onLogout={() => logout.mutate()}
      loggingOut={logout.isPending}
    />
  );
}

"use client";

import { Building2, Layers, LayoutDashboard } from "lucide-react";
import { useLogout } from "@/features/auth/hooks";
import { NavShell, type NavItem } from "./nav-shell";

const items: NavItem[] = [
  { href: "/", label: "Visão geral", Icon: LayoutDashboard },
  { href: "/empresas", label: "Empresas", Icon: Building2 },
  { href: "/materiais", label: "Materiais", Icon: Layers },
];

export function Sidebar() {
  const logout = useLogout();

  return (
    <NavShell home="/" area="Administração da plataforma" items={items} onLogout={() => logout.mutate()} loggingOut={logout.isPending} />
  );
}

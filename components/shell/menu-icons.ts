import { Calculator, Factory, Settings, Users, type LucideIcon } from "lucide-react";
import type { MenuEntry } from "@/lib/auth/roles";

export const MENU_ICONS: Record<MenuEntry["key"], LucideIcon> = {
  orcamentos: Calculator,
  usuarios: Users,
  configuracoes: Settings,
  lancamentos: Factory,
};

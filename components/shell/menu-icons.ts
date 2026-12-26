import { Calculator, Coins, Factory, Settings, Users, type LucideIcon } from "lucide-react";
import type { MenuEntry } from "@/lib/auth/roles";

export const MENU_ICONS: Record<MenuEntry["key"], LucideIcon> = {
  orcamentos: Calculator,
  "precos-materiais": Coins,
  usuarios: Users,
  configuracoes: Settings,
  lancamentos: Factory,
};

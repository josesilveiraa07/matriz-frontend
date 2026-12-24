"use client";

import clsx from "clsx";
import { Calculator, Factory, LayoutDashboard, LogOut, Settings, UserCog, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { useCompanyLogout, useCurrentUser, useMenu } from "@/features/company-auth/hooks";
import { COMPANY_HOME_PATH } from "@/lib/auth/constants";
import { roleLabel, type MenuEntry } from "@/lib/auth/roles";

const ICONS: Record<MenuEntry["key"], typeof Users> = {
  orcamentos: Calculator,
  usuarios: Users,
  configuracoes: Settings,
  lancamentos: Factory,
};

const ACCOUNT_PATH = "/minha-conta";

const itemBase = "flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-sm font-semibold transition-all";

export function CompanySidebar() {
  const pathname = usePathname();
  const logout = useCompanyLogout();
  const { data: user } = useCurrentUser();
  const { menu } = useMenu();
  const homeActive = pathname === COMPANY_HOME_PATH;

  return (
    <aside className="flex shrink-0 items-center justify-between gap-4 border-b-2 border-dashed border-steel bg-tag/60 px-5 py-4 backdrop-blur md:sticky md:top-0 md:h-screen md:w-64 md:flex-col md:items-stretch md:justify-start md:border-b-0 md:border-r-2 md:py-8">
      <Link href={COMPANY_HOME_PATH} aria-label="Matriz, início"><Logo /></Link>
      <nav aria-label="Principal" className="flex gap-2 md:mt-10 md:flex-col">
        <Link
          href={COMPANY_HOME_PATH}
          aria-current={homeActive ? "page" : undefined}
          className={clsx(itemBase, homeActive ? "border-ink bg-ink text-tag shadow-[0_3px_0_#1c2428]" : "border-transparent text-ink-soft hover:border-line hover:bg-tag")}
        >
          <LayoutDashboard size={18} />
          <span className="sr-only sm:not-sr-only">Início</span>
        </Link>
        {menu.map((entry) => {
          const Icon = ICONS[entry.key];
          if (!entry.available) {
            return (
              <span
                key={entry.key}
                aria-disabled="true"
                title="Em breve"
                className={clsx(itemBase, "cursor-not-allowed border-transparent text-ink-soft/50")}
              >
                <Icon size={18} />
                <span className="sr-only sm:not-sr-only">{entry.label}</span>
                <span className="ml-auto hidden text-[10px] font-bold uppercase tracking-wider md:inline">Em breve</span>
              </span>
            );
          }
          const active = pathname.startsWith(entry.href);
          return (
            <Link
              key={entry.key}
              href={entry.href}
              aria-current={active ? "page" : undefined}
              className={clsx(itemBase, active ? "border-ink bg-ink text-tag shadow-[0_3px_0_#1c2428]" : "border-transparent text-ink-soft hover:border-line hover:bg-tag")}
            >
              <Icon size={18} />
              <span className="sr-only sm:not-sr-only">{entry.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="flex flex-col gap-1 md:mt-auto">
        {user ? (
          <div className="hidden px-3.5 text-xs text-ink-soft md:block">
            <p className="truncate font-semibold text-ink">{user.name}</p>
            <p>{roleLabel(user.role)}</p>
          </div>
        ) : null}
        <Link
          href={ACCOUNT_PATH}
          aria-current={pathname === ACCOUNT_PATH ? "page" : undefined}
          className={clsx(
            "flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold",
            pathname === ACCOUNT_PATH ? "bg-ink text-tag" : "text-ink-soft hover:bg-tag hover:text-ink",
          )}
        >
          <UserCog size={18} />
          <span className="sr-only sm:not-sr-only">Minha conta</span>
        </Link>
        <button
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-soft hover:bg-clay/15 hover:text-clay-deep"
        >
          <LogOut size={18} />
          <span className="sr-only sm:not-sr-only">Sair</span>
        </button>
      </div>
    </aside>
  );
}

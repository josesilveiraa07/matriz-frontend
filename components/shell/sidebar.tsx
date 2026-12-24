"use client";

import clsx from "clsx";
import { Building2, LayoutDashboard, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLogout } from "@/features/auth/hooks";
import { Logo } from "@/components/ui/logo";

const links = [
  { href: "/", label: "Visão geral", Icon: LayoutDashboard },
  { href: "/empresas", label: "Empresas", Icon: Building2 },
];

export function Sidebar() {
  const pathname = usePathname();
  const logout = useLogout();

  return (
    <aside className="flex shrink-0 items-center justify-between gap-4 border-b-2 border-dashed border-steel bg-tag/60 px-5 py-4 backdrop-blur md:sticky md:top-0 md:h-screen md:w-64 md:flex-col md:items-stretch md:justify-start md:border-b-0 md:border-r-2 md:py-8">
      <Link href="/" aria-label="Matriz, início"><Logo /></Link>
      <nav aria-label="Principal" className="flex gap-2 md:mt-10 md:flex-col">
        {links.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-sm font-semibold transition-all",
                active
                  ? "border-ink bg-ink text-tag shadow-[0_3px_0_#1c2428]"
                  : "border-transparent text-ink-soft hover:border-line hover:bg-tag",
              )}
            >
              <Icon size={18} />
              <span className="sr-only sm:not-sr-only">{label}</span>
            </Link>
          );
        })}
      </nav>
      <button
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-soft hover:bg-clay/15 hover:text-clay-deep md:mt-auto"
      >
        <LogOut size={18} />
        <span className="sr-only sm:not-sr-only">Sair</span>
      </button>
    </aside>
  );
}

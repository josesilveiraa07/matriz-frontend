"use client";

import clsx from "clsx";
import { LogOut, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/logo";

export interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
  /** true while the screen does not exist yet. */
  soon?: boolean;
}

interface Props {
  home: string;
  area: string;
  items: NavItem[];
  secondary?: NavItem[];
  user?: { name: string; detail: string };
  onLogout: () => void;
  loggingOut: boolean;
}

const itemClasses = "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors";

/** Sidebar on desktop, top bar on small screens. Shared by the platform and company areas. */
export function NavShell({ home, area, items, secondary = [], user, onLogout, loggingOut }: Props) {
  const pathname = usePathname();

  const renderItem = ({ href, label, Icon, soon }: NavItem) => {
    if (soon) {
      return (
        <span key={href} aria-disabled="true" title="Em breve" className={clsx(itemClasses, "cursor-default text-night-muted/55")}>
          <Icon size={17} aria-hidden />
          {label}
          <span className="ml-auto text-[11px] font-normal">Em breve</span>
        </span>
      );
    }
    const active = href === home ? pathname === home : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={clsx(itemClasses, active ? "bg-night-soft text-white" : "text-night-muted hover:bg-night-soft hover:text-white")}
      >
        <Icon size={17} aria-hidden className={active ? "text-night-accent" : undefined} />
        {label}
      </Link>
    );
  };

  return (
    <aside className="flex shrink-0 flex-col gap-2 bg-night px-3 py-3 text-night-muted md:sticky md:top-0 md:h-screen md:w-60 md:py-5">
      <div className="px-2">
        <Link href={home} aria-label="Matriz, início" className="inline-block rounded-md">
          <Logo inverse />
        </Link>
        <p className="mt-1.5 hidden text-xs text-night-muted md:block">{area}</p>
      </div>
      <nav aria-label="Principal" className="flex flex-wrap gap-1 md:mt-5 md:flex-col md:flex-nowrap">
        {items.map(renderItem)}
      </nav>
      <div className="flex items-center gap-1 overflow-x-auto border-t border-night-line pt-2 md:mt-auto md:flex-col md:items-stretch md:overflow-visible md:pt-3">
        {user ? (
          <div className="hidden px-3 pb-2 md:block">
            <p className="truncate text-sm font-medium text-white">{user.name}</p>
            <p className="truncate text-xs">{user.detail}</p>
          </div>
        ) : null}
        {secondary.map(renderItem)}
        <button onClick={onLogout} disabled={loggingOut} className={clsx(itemClasses, "text-night-muted hover:bg-night-soft hover:text-white")}>
          <LogOut size={17} aria-hidden />
          Sair
        </button>
      </div>
    </aside>
  );
}

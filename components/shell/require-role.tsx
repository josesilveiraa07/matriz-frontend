"use client";

import type { ReactNode } from "react";
import { LoadingBench } from "@/components/ui/spinner";
import { TagCard } from "@/components/ui/tag-card";
import { useCurrentUser } from "@/features/company-auth/hooks";
import { messageForError } from "@/lib/api/errors";
import { canAccess, type Role } from "@/lib/auth/roles";

export function NoPermission() {
  return (
    <TagCard className="p-8 text-center">
      <h1 className="mb-2 text-2xl font-extrabold">Sem permissão</h1>
      <p className="font-semibold">Você não tem permissão para acessar esta área. Fale com o administrador da sua empresa.</p>
    </TagCard>
  );
}

/** Renders children only for the allowed profiles (UI guard; the API enforces it for real). */
export function RequireRole({ roles, children }: { roles: readonly Role[]; children: ReactNode }) {
  const { data, isPending, isError, error } = useCurrentUser();
  if (isPending) return <LoadingBench />;
  if (isError) return <TagCard className="p-8 text-center"><p className="font-semibold">{messageForError(error)}</p></TagCard>;
  return canAccess(data.role, roles) ? <>{children}</> : <NoPermission />;
}

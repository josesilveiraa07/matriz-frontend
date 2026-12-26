"use client";

import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Loading } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";
import { useCurrentUser } from "@/features/company-auth/hooks";
import { messageForError } from "@/lib/api/errors";
import { canAccess, type Role } from "@/lib/auth/roles";

export function NoPermission() {
  return (
    <Card className="p-8 text-center">
      <h1 className="mb-2 text-xl font-semibold">Sem permissão</h1>
      <p className="text-sm text-muted">Você não tem permissão para acessar esta área. Fale com o administrador da sua empresa.</p>
    </Card>
  );
}

/** Renders children only for the allowed profiles (UI guard; the API enforces it for real). */
export function RequireRole({ roles, children }: { roles: readonly Role[]; children: ReactNode }) {
  const { data, isPending, isError, error } = useCurrentUser();
  if (isPending) return <Loading />;
  if (isError) return <ErrorState message={messageForError(error)} />;
  return canAccess(data.role, roles) ? <>{children}</> : <NoPermission />;
}

"use client";

import { UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { NoPermission, RequireRole } from "@/components/shell/require-role";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { controlClasses } from "@/components/ui/control";
import { PageHeader } from "@/components/ui/page-header";
import { Loading } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useCurrentUser } from "@/features/company-auth/hooks";
import { ApiError, messageForError } from "@/lib/api/errors";
import type { CompanyUser } from "@/lib/api/types";
import { roleLabel } from "@/lib/auth/roles";
import { useChangeUserRole, useCompanyUsers, useDeactivateUser, useReactivateUser } from "./hooks";
import { InviteUserForm } from "./invite-user-form";
import { ASSIGNABLE_ROLES, deactivationWarning, isAssignable } from "./logic";

export function UsersView() {
  return (
    <RequireRole roles={["admin"]}>
      <UsersContent />
    </RequireRole>
  );
}

function UsersContent() {
  const me = useCurrentUser().data;
  const { data, isPending, isError, error, refetch, isFetching } = useCompanyUsers();
  const changeRole = useChangeUserRole(me?.uuid);
  const deactivate = useDeactivateUser(me?.uuid);
  const reactivate = useReactivateUser(me?.uuid);
  const [inviting, setInviting] = useState(false);
  const [confirming, setConfirming] = useState<CompanyUser | null>(null);

  const doReactivate = (user: CompanyUser) =>
    reactivate.mutate(user.uuid, {
      onSuccess: () => {
        toast.success(`${user.name} foi reativado.`);
        setInviting(false);
      },
      onError: (e) => toast.error(messageForError(e)),
    });

  const doDeactivate = (user: CompanyUser) =>
    deactivate.mutate(user.uuid, {
      onSuccess: () => toast.success(`${user.name} foi desativado.`),
      onError: (e) => toast.error(messageForError(e)),
      onSettled: () => setConfirming(null),
    });

  const doChangeRole = (user: CompanyUser, role: string) =>
    changeRole.mutate(
      { uuid: user.uuid, role },
      {
        onSuccess: () => toast.success(`Perfil de ${user.name} agora é ${roleLabel(role)}.`),
        onError: (e) => toast.error(messageForError(e)),
      },
    );

  return (
    <div className="animate-rise flex flex-col gap-6">
      <PageHeader
        title="Usuários"
        description="Quem tem acesso à empresa e com qual perfil."
        action={
          <Button onClick={() => setInviting(true)}>
            <UserPlus size={16} aria-hidden /> Convidar usuário
          </Button>
        }
      />

      {isPending ? (
        <Loading />
      ) : isError && error instanceof ApiError && error.isForbidden ? (
        <NoPermission />
      ) : isError ? (
        <ErrorState message={messageForError(error)} onRetry={() => refetch()} retrying={isFetching} />
      ) : data.length === 0 ? (
        <Card>
          <EmptyState Icon={Users} title="Nenhum usuário" description="Convide alguém da equipe para começar." />
        </Card>
      ) : (
        <Card>
          <ul className="divide-y divide-line">
            {data.map((u) => (
              <UserRow
                key={u.uuid}
                user={u}
                isSelf={u.uuid === me?.uuid}
                busy={
                  (changeRole.isPending && changeRole.variables?.uuid === u.uuid) ||
                  (reactivate.isPending && reactivate.variables === u.uuid)
                }
                onChangeRole={(role) => doChangeRole(u, role)}
                onDeactivate={() => setConfirming(u)}
                onReactivate={() => doReactivate(u)}
              />
            ))}
          </ul>
        </Card>
      )}

      <Modal open={inviting} onClose={() => setInviting(false)} title="Convidar usuário">
        <InviteUserForm users={data ?? []} onReactivate={doReactivate} onDone={() => setInviting(false)} />
      </Modal>
      <Modal open={confirming !== null} onClose={() => setConfirming(null)} title="Desativar usuário">
        {confirming && (
          <div className="flex flex-col gap-4 text-sm">
            <p>
              <strong>{confirming.name}</strong>
              {confirming.uuid === me?.uuid ? " (você)" : ""}
            </p>
            <p role={confirming.uuid === me?.uuid ? "alert" : undefined}>{deactivationWarning(confirming, me?.uuid)}</p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setConfirming(null)}>Cancelar</Button>
              <Button variant="danger" loading={deactivate.isPending} onClick={() => doDeactivate(confirming)}>Desativar</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

interface RowProps {
  user: CompanyUser;
  isSelf: boolean;
  busy: boolean;
  onChangeRole: (role: string) => void;
  onDeactivate: () => void;
  onReactivate: () => void;
}

function UserRow({ user, isSelf, busy, onChangeRole, onDeactivate, onReactivate }: RowProps) {
  const roles: readonly string[] = isAssignable(user.role) ? ASSIGNABLE_ROLES : [...ASSIGNABLE_ROLES, user.role];
  return (
    <li className="flex flex-col gap-3 px-5 py-3.5 text-sm lg:flex-row lg:items-center lg:justify-between">
      <div className={`min-w-0 ${user.active ? "" : "text-muted"}`}>
        <p className="font-medium">
          {user.name}
          {isSelf && <span className="ml-2 text-xs font-normal text-muted">(você)</span>}
        </p>
        <p className="break-words text-[13px] text-muted">{user.email}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="w-28">
          <Badge tone={user.active ? "success" : "neutral"}>{user.active ? "Ativo" : "Desativado"}</Badge>
        </span>
        <select
          aria-label={`Perfil de ${user.name}`}
          value={user.role}
          disabled={busy || !user.active}
          onChange={(e) => onChangeRole(e.target.value)}
          className={controlClasses(false, "h-8! w-full! sm:w-56! text-[13px]!")}
        >
          {roles.map((r) => (
            <option key={r} value={r} disabled={!isAssignable(r)}>
              {roleLabel(r)}
            </option>
          ))}
        </select>
        <span className="flex w-24 sm:justify-end">
          {user.active ? (
            <Button variant="danger-ghost" size="sm" disabled={busy} onClick={onDeactivate}>Desativar</Button>
          ) : (
            <Button variant="secondary" size="sm" loading={busy} onClick={onReactivate}>Reativar</Button>
          )}
        </span>
      </div>
    </li>
  );
}

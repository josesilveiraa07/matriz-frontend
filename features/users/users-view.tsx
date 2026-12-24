"use client";

import { UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { NoPermission, RequireRole } from "@/components/shell/require-role";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { LoadingBench } from "@/components/ui/spinner";
import { TagCard } from "@/components/ui/tag-card";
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
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">Equipe</p>
          <h1 className="text-4xl font-extrabold md:text-5xl">Usuários</h1>
        </div>
        <Button onClick={() => setInviting(true)}><UserPlus size={18} /> Convidar usuário</Button>
      </header>

      {isPending ? (
        <LoadingBench />
      ) : isError && error instanceof ApiError && error.isForbidden ? (
        <NoPermission />
      ) : isError ? (
        <TagCard className="p-8 text-center">
          <p className="mb-3 font-semibold">{messageForError(error)}</p>
          <Button variant="ghost" onClick={() => refetch()} loading={isFetching}>Tentar de novo</Button>
        </TagCard>
      ) : data.length === 0 ? (
        <div className="dashed-outline flex flex-col items-center gap-3 bg-tag/50 py-16 text-ink-soft">
          <Users size={40} className="text-amber-deep" />
          <p className="font-display text-xl font-semibold text-ink">Nenhum usuário por aqui</p>
          <p className="text-sm">Convide alguém da equipe para começar.</p>
        </div>
      ) : (
        <TagCard className="p-4 md:p-7">
          <ul className="divide-y divide-dashed divide-steel">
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
        </TagCard>
      )}

      <Modal open={inviting} onClose={() => setInviting(false)} title="Convidar usuário">
        <InviteUserForm users={data ?? []} onReactivate={doReactivate} onDone={() => setInviting(false)} />
      </Modal>
      <Modal open={confirming !== null} onClose={() => setConfirming(null)} title="Desativar usuário">
        {confirming && (
          <div className="flex flex-col gap-4">
            <p>
              <strong>{confirming.name}</strong>
              {confirming.uuid === me?.uuid ? " (você)" : ""}
            </p>
            <p role={confirming.uuid === me?.uuid ? "alert" : undefined}>{deactivationWarning(confirming, me?.uuid)}</p>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setConfirming(null)}>Cancelar</Button>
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
    <li className={`flex flex-wrap items-center justify-between gap-3 py-3 ${user.active ? "" : "opacity-70"}`}>
      <div>
        <p className="font-semibold">
          {user.name}
          {isSelf && <span className="ml-2 text-xs text-ink-soft">(você)</span>}
        </p>
        <p className="text-sm text-ink-soft">{user.email}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${user.active ? "bg-sage/25 text-sage-deep" : "bg-clay/20 text-clay-deep"}`}>
          {user.active ? "Ativo" : "Desativado"}
        </span>
        <select
          aria-label={`Perfil de ${user.name}`}
          value={user.role}
          disabled={busy || !user.active}
          onChange={(e) => onChangeRole(e.target.value)}
          className="rounded-xl border-2 border-line bg-white/70 px-3 py-1.5 text-sm disabled:opacity-60"
        >
          {roles.map((r) => (
            <option key={r} value={r} disabled={!isAssignable(r)}>
              {roleLabel(r)}
            </option>
          ))}
        </select>
        {user.active ? (
          <Button variant="danger" className="px-3 py-1.5" disabled={busy} onClick={onDeactivate}>Desativar</Button>
        ) : (
          <Button variant="ghost" className="px-3 py-1.5" loading={busy} onClick={onReactivate}>Reativar</Button>
        )}
      </div>
    </li>
  );
}

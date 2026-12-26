"use client";

import { Building2, Plus, Search, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { controlClasses } from "@/components/ui/control";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Loading } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { InviteForm } from "@/features/invitations/invite-form";
import { useRevokeInvitation, useSentInvitations } from "@/features/invitations/sent";
import { invitationStatus } from "@/features/invitations/status";
import { messageForError } from "@/lib/api/errors";
import type { Company } from "@/lib/api/types";
import { CompanyForm } from "./company-form";
import { useCompanies } from "./hooks";
import { formatCnpj, formatDate } from "./utils";

const columns = "md:grid-cols-[minmax(0,1fr)_10rem_9rem_9rem]";

export function CompaniesView() {
  const { data, isPending, isError, error, refetch, isFetching } = useCompanies();
  const sent = useSentInvitations();
  const revoke = useRevokeInvitation();
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [inviting, setInviting] = useState<Company | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return (data ?? []).filter(
      (c) => !q || c.name.toLowerCase().includes(q) || (digits && c.cnpj.replace(/\D/g, "").includes(digits)),
    );
  }, [data, query]);

  const invitations = sent.data ?? [];

  return (
    <div className="animate-rise flex flex-col gap-6">
      <PageHeader
        title="Empresas"
        description="Cadastre clientes e convide o administrador de cada um."
        action={
          <Button onClick={() => setCreating(true)}>
            <Plus size={16} aria-hidden /> Nova empresa
          </Button>
        }
      />

      {isPending ? (
        <Loading />
      ) : isError ? (
        <ErrorState message={messageForError(error)} onRetry={() => refetch()} retrying={isFetching} />
      ) : (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3">
            <div className="relative w-full max-w-sm">
              <Search size={16} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Buscar empresa por nome ou CNPJ"
                placeholder="Buscar por nome ou CNPJ"
                className={controlClasses(false, "pl-9")}
              />
            </div>
            <p className="px-2 text-[13px] text-muted">
              {filtered.length} {filtered.length === 1 ? "empresa" : "empresas"}
            </p>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              Icon={Building2}
              title={query ? "Nenhum resultado" : "Nenhuma empresa cadastrada"}
              description={query ? "Nenhuma empresa encontrada nessa busca." : "Cadastre a primeira empresa para começar."}
            />
          ) : (
            <>
              <div aria-hidden className={`hidden gap-4 border-b border-line bg-canvas px-5 py-2 text-xs font-medium text-muted md:grid ${columns}`}>
                <span>Nome</span>
                <span>CNPJ</span>
                <span>Cadastro</span>
                <span />
              </div>
              <ul className="divide-y divide-line">
                {filtered.map((c) => (
                  <li key={c.uuid} className={`grid items-center gap-x-4 gap-y-1 px-5 py-3 text-sm hover:bg-canvas/60 ${columns}`}>
                    <h2 className="font-medium">{c.name}</h2>
                    <p className="font-mono text-[13px] text-muted">{formatCnpj(c.cnpj)}</p>
                    <p className="text-muted">{formatDate(c.created_at)}</p>
                    <Button variant="secondary" size="sm" className="mt-2 justify-self-start md:mt-0 md:justify-self-end" onClick={() => setInviting(c)}>
                      <UserPlus size={14} aria-hidden /> Convidar admin
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      )}

      {invitations.length > 0 && (
        <section aria-labelledby="sent-title">
          <Card>
            <CardHeader id="sent-title" title="Convites desta sessão" description="A API ainda não lista convites; aqui ficam os que você enviou agora." />
            <ul className="divide-y divide-line">
              {invitations.map((inv) => {
                const revoked = inv.status === "revoked";
                const status = invitationStatus(inv.status);
                return (
                  <li key={inv.uuid} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="break-words font-medium">{inv.email || "Convite sem e-mail"}</p>
                      <p className="text-[13px] text-muted">{inv.companyName}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={status.tone}>{status.label}</Badge>
                      {!revoked && (
                        <Button
                          variant="danger-ghost"
                          size="sm"
                          loading={revoke.isPending && revoke.variables === inv.uuid}
                          onClick={() =>
                            revoke.mutate(inv.uuid, {
                              onSuccess: () => toast.success("Convite revogado."),
                              onError: (e) => toast.error(messageForError(e)),
                            })
                          }
                        >
                          Revogar
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </section>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Nova empresa">
        <CompanyForm onDone={() => setCreating(false)} />
      </Modal>
      <Modal open={inviting !== null} onClose={() => setInviting(null)} title="Convidar admin">
        {inviting && <InviteForm company={inviting} onDone={() => setInviting(null)} />}
      </Modal>
    </div>
  );
}

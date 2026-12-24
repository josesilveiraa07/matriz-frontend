"use client";

import { Hammer, Plus, Search, UserPlus, Ban } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { LoadingBench } from "@/components/ui/spinner";
import { TagCard } from "@/components/ui/tag-card";
import { messageForError } from "@/lib/api/errors";
import type { Company } from "@/lib/api/types";
import { InviteForm } from "@/features/invitations/invite-form";
import { useRevokeInvitation, useSentInvitations } from "@/features/invitations/sent";
import { CompanyForm } from "./company-form";
import { useCompanies } from "./hooks";
import { formatCnpj, formatDate } from "./utils";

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
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">Clientes</p>
          <h1 className="text-4xl font-extrabold md:text-5xl">Empresas</h1>
        </div>
        <Button onClick={() => setCreating(true)}><Plus size={18} /> Nova empresa</Button>
      </header>

      <div className="relative max-w-md">
        <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar empresa por nome ou CNPJ"
          placeholder="Buscar por nome ou CNPJ"
          className="w-full rounded-xl border-2 border-line bg-white/70 py-2.5 pl-10 pr-3 focus:border-sage-deep focus:outline-none"
        />
      </div>

      {isPending ? (
        <LoadingBench />
      ) : isError ? (
        <TagCard className="p-8 text-center">
          <p className="mb-3 font-semibold">{messageForError(error)}</p>
          <Button variant="ghost" onClick={() => refetch()} loading={isFetching}>Tentar de novo</Button>
        </TagCard>
      ) : filtered.length === 0 ? (
        <div className="dashed-outline flex flex-col items-center gap-3 bg-tag/50 py-16 text-ink-soft">
          <Hammer size={40} className="sway text-amber-deep" />
          <p className="font-display text-xl font-semibold text-ink">Caixa de ferramentas vazia</p>
          <p className="text-sm">{query ? "Nenhuma empresa encontrada nessa busca." : "Cadastre a primeira empresa para começar."}</p>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {filtered.map((c, i) => (
              <motion.li
                key={c.uuid}
                layout
                initial={{ opacity: 0, y: 20, rotate: -2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 180, damping: 16, delay: Math.min(i, 8) * 0.04 }}
                whileHover={{ y: -4, rotate: 0.6 }}
              >
                <TagCard className="flex h-full flex-col gap-3 p-6 pt-8">
                  <h2 className="text-xl font-bold leading-tight">{c.name}</h2>
                  <p className="font-mono text-sm text-ink-soft">{formatCnpj(c.cnpj)}</p>
                  <p className="text-xs text-ink-soft">Desde {formatDate(c.created_at)}</p>
                  <Button variant="ghost" className="mt-auto" onClick={() => setInviting(c)}>
                    <UserPlus size={16} /> Convidar admin
                  </Button>
                </TagCard>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {invitations.length > 0 && (
        <section aria-labelledby="sent-title">
          <TagCard className="p-7">
            <h2 id="sent-title" className="text-xl font-bold">Convites desta sessão</h2>
            <p className="mb-4 text-sm text-ink-soft">A API ainda não lista convites; aqui ficam os que você enviou agora.</p>
            <ul className="divide-y divide-dashed divide-steel">
              {invitations.map((inv) => {
                const revoked = inv.status === "revoked";
                return (
                  <li key={inv.uuid} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-semibold">{inv.email || "Convite sem e-mail"}</p>
                      <p className="text-xs text-ink-soft">{inv.companyName}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${revoked ? "bg-clay/20 text-clay-deep" : "bg-sage/25 text-sage-deep"}`}>
                        {revoked ? "revogado" : inv.status}
                      </span>
                      {!revoked && (
                        <Button
                          variant="danger"
                          className="px-3 py-1.5"
                          loading={revoke.isPending && revoke.variables === inv.uuid}
                          onClick={() =>
                            revoke.mutate(inv.uuid, {
                              onSuccess: () => toast.success("Convite revogado."),
                              onError: (e) => toast.error(messageForError(e)),
                            })
                          }
                        >
                          <Ban size={14} /> Revogar
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </TagCard>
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

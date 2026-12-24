"use client";

import { Building2, Hammer, MailPlus, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { LoadingBench } from "@/components/ui/spinner";
import { TagCard } from "@/components/ui/tag-card";
import { messageForError } from "@/lib/api/errors";
import { useSentInvitations } from "@/features/invitations/sent";
import { useCompanies } from "./hooks";
import { formatCnpj, formatDate, isThisWeek } from "./utils";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item = {
  hidden: { opacity: 0, y: 24, rotate: -1.5 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { type: "spring" as const, stiffness: 160, damping: 16 } },
};

export function Overview() {
  const { data, isPending, isError, error, refetch } = useCompanies();
  const sent = useSentInvitations();

  if (isPending) return <LoadingBench />;
  if (isError) {
    return (
      <TagCard className="p-8 text-center">
        <p className="mb-3 font-semibold">{messageForError(error)}</p>
        <button onClick={() => refetch()} className="underline">Tentar de novo</button>
      </TagCard>
    );
  }

  const week = data.filter((c) => isThisWeek(c.created_at)).length;
  const pending = (sent.data ?? []).filter((i) => i.status !== "revoked").length;
  const recent = [...data].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5);

  const kpis = [
    { label: "Empresas na oficina", value: data.length, Icon: Building2, tone: "text-sage-deep bg-sage/20" },
    { label: "Novas esta semana", value: week, Icon: Sparkles, tone: "text-amber-deep bg-amber/20" },
    { label: "Convites desta sessão", value: pending, Icon: MailPlus, tone: "text-clay-deep bg-clay/20" },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-8">
      <motion.header variants={item}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">Painel da plataforma</p>
        <h1 className="text-4xl font-extrabold md:text-5xl">A oficina está funcionando.</h1>
      </motion.header>

      <div className="grid gap-5 sm:grid-cols-3">
        {kpis.map(({ label, value, Icon, tone }) => (
          <motion.div key={label} variants={item} whileHover={{ y: -4, rotate: 0.8 }}>
            <TagCard className="p-6">
              <span className={`mb-4 inline-grid rounded-xl p-2.5 ${tone}`}><Icon size={22} /></span>
              <p className="font-display text-5xl font-extrabold tabular-nums">{value}</p>
              <p className="mt-1 text-sm text-ink-soft">{label}</p>
            </TagCard>
          </motion.div>
        ))}
      </div>

      <motion.div variants={item}>
        <TagCard className="p-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Últimas na bancada</h2>
            <Link href="/empresas" className="text-sm font-semibold text-sage-deep underline-offset-4 hover:underline">Ver todas</Link>
          </div>
          {recent.length === 0 ? (
            <div className="dashed-outline flex flex-col items-center gap-2 py-10 text-ink-soft">
              <Hammer size={32} />
              <p>Caixa de ferramentas vazia. Cadastre a primeira empresa!</p>
            </div>
          ) : (
            <ul className="divide-y divide-dashed divide-steel">
              {recent.map((c) => (
                <li key={c.uuid} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="font-semibold">{c.name}</span>
                  <span className="font-mono text-xs text-ink-soft">{formatCnpj(c.cnpj)} · {formatDate(c.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </TagCard>
      </motion.div>
    </motion.div>
  );
}

"use client";

import { Building2 } from "lucide-react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Loading } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useSentInvitations } from "@/features/invitations/sent";
import { messageForError } from "@/lib/api/errors";
import { useCompanies } from "./hooks";
import { formatCnpj, formatDate, isThisWeek } from "./utils";

export function Overview() {
  const { data, isPending, isError, error, refetch, isFetching } = useCompanies();
  const sent = useSentInvitations();

  if (isPending) return <Loading />;
  if (isError) return <ErrorState message={messageForError(error)} onRetry={() => refetch()} retrying={isFetching} />;

  const week = data.filter((c) => isThisWeek(c.created_at)).length;
  const pending = (sent.data ?? []).filter((i) => i.status !== "revoked").length;
  const recent = [...data].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5);

  const kpis = [
    { label: "Empresas cadastradas", value: data.length },
    { label: "Novas nos últimos 7 dias", value: week },
    { label: "Convites desta sessão", value: pending },
  ];

  return (
    <div className="animate-rise flex flex-col gap-6">
      <PageHeader title="Visão geral" description="Empresas atendidas pela plataforma." />

      <Card>
        <dl className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {kpis.map(({ label, value }) => (
            <div key={label} className="px-5 py-4">
              <dt className="text-[13px] text-muted">{label}</dt>
              <dd className="mt-1 text-3xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card>
        <CardHeader
          title="Cadastros recentes"
          action={
            <Link href="/empresas" className={buttonClasses("secondary", "sm")}>
              Ver todas
            </Link>
          }
        />
        {recent.length === 0 ? (
          <EmptyState Icon={Building2} title="Nenhuma empresa cadastrada" description="Cadastre a primeira empresa na tela Empresas." />
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((c) => (
              <li key={c.uuid} className="grid gap-x-4 gap-y-0.5 px-5 py-3 text-sm sm:grid-cols-[1fr_12rem_8rem]">
                <span className="font-medium">{c.name}</span>
                <span className="font-mono text-[13px] text-muted">{formatCnpj(c.cnpj)}</span>
                <span className="text-muted sm:text-right">{formatDate(c.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

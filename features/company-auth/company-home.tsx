"use client";

import { LoadingBench } from "@/components/ui/spinner";
import { TagCard } from "@/components/ui/tag-card";
import { messageForError } from "@/lib/api/errors";
import { roleLabel } from "@/lib/auth/roles";
import { useCurrentUser } from "./hooks";

export function CompanyHome() {
  const { data, isPending, isError, error, refetch } = useCurrentUser();

  if (isPending) return <LoadingBench />;
  if (isError) {
    return (
      <TagCard className="p-8 text-center">
        <p className="mb-3 font-semibold">{messageForError(error)}</p>
        <button onClick={() => refetch()} className="underline">Tentar de novo</button>
      </TagCard>
    );
  }

  return (
    <header>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">{roleLabel(data.role)}</p>
      <h1 className="text-4xl font-extrabold md:text-5xl">Olá, {data.name}.</h1>
      <p className="mt-3 text-ink-soft">As próximas áreas da sua oficina aparecerão no menu ao lado conforme forem liberadas.</p>
    </header>
  );
}

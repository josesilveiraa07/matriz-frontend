"use client";

import { PageHeader } from "@/components/ui/page-header";
import { Loading } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";
import { messageForError } from "@/lib/api/errors";
import { roleLabel } from "@/lib/auth/roles";
import { useCurrentUser } from "./hooks";

export function CompanyHome() {
  const { data, isPending, isError, error, refetch, isFetching } = useCurrentUser();

  if (isPending) return <Loading />;
  if (isError) return <ErrorState message={messageForError(error)} onRetry={() => refetch()} retrying={isFetching} />;

  return (
    <div className="animate-rise flex flex-col gap-2">
      <PageHeader title={`Olá, ${data.name}`} description={roleLabel(data.role)} />
      <p className="mt-4 max-w-prose rounded-lg border border-line bg-surface p-5 text-sm text-muted shadow-card">
        As próximas áreas aparecerão no menu ao lado conforme forem liberadas.
      </p>
    </div>
  );
}

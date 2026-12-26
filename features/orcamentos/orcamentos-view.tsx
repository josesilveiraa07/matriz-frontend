"use client";

import { Calculator } from "lucide-react";
import { RequireRole } from "@/components/shell/require-role";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/states";
import { WeightRequestCard } from "./weight-request-card";

export function OrcamentosView() {
  return (
    <RequireRole roles={["admin", "estimator"]}>
      <OrcamentosContent />
    </RequireRole>
  );
}

function OrcamentosContent() {
  return (
    <div className="animate-rise flex flex-col gap-6">
      <PageHeader title="Orçamentos" description="Orçamentos da empresa." />
      <WeightRequestCard />
      <Card>
        <EmptyState
          Icon={Calculator}
          title="Nenhum orçamento ainda"
          description="Os orçamentos da empresa aparecerão aqui."
        />
      </Card>
    </div>
  );
}

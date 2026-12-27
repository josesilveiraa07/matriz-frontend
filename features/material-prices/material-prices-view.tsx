"use client";

import { Coins } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { NoPermission, RequireRole } from "@/components/shell/require-role";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Loading } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useCurrentUser } from "@/features/company-auth/hooks";
import { ApiError, messageForError } from "@/lib/api/errors";
import type { CompanyMaterialPrice } from "@/lib/api/types";
import { PRICE_VIEW_ROLES } from "@/lib/auth/roles";
import { useMaterialPrices, useRemoveMaterialPrice } from "./hooks";
import { MaterialPriceForm } from "./material-price-form";
import { canEditPrices, describePriceFailure, formatPricePerKg } from "./logic";

export function MaterialPricesView() {
  return (
    <RequireRole roles={PRICE_VIEW_ROLES}>
      <MaterialPricesContent />
    </RequireRole>
  );
}

function MaterialPricesContent() {
  const role = useCurrentUser().data?.role ?? "";
  const canEdit = canEditPrices(role);
  const { data, isPending, isError, error, refetch, isFetching } = useMaterialPrices();
  const remove = useRemoveMaterialPrice();
  const [editing, setEditing] = useState<CompanyMaterialPrice | null>(null);
  const [removing, setRemoving] = useState<CompanyMaterialPrice | null>(null);

  const doRemove = (material: CompanyMaterialPrice) =>
    remove.mutate(material.uuid, {
      onSuccess: () => toast.success(`Preço de ${material.name} removido.`),
      onError: (e) => toast.error(describePriceFailure(e)),
      onSettled: () => setRemoving(null),
    });

  return (
    <div className="animate-rise flex flex-col gap-6">
      <PageHeader
        title="Preços de materiais"
        description={
          canEdit
            ? "Quanto a sua empresa paga por quilo de cada material."
            : "Quanto a sua empresa paga por quilo de cada material. Só o Administrador da empresa altera os preços."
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
          <EmptyState
            Icon={Coins}
            title="Nenhum material disponível"
            description="Ainda não há materiais ativos para receber preço."
          />
        </Card>
      ) : (
        <Card>
          <ul className="divide-y divide-line">
            {data.map((material) => (
              <MaterialRow
                key={material.uuid}
                material={material}
                canEdit={canEdit}
                busy={remove.isPending && remove.variables === material.uuid}
                onEdit={() => setEditing(material)}
                onRemove={() => setRemoving(material)}
              />
            ))}
          </ul>
        </Card>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.price_cents_per_kg === null ? "Definir preço" : "Alterar preço"}
      >
        {editing && <MaterialPriceForm material={editing} onDone={() => setEditing(null)} />}
      </Modal>
      <Modal open={removing !== null} onClose={() => setRemoving(null)} title="Remover preço">
        {removing && (
          <div className="flex flex-col gap-4 text-sm">
            <p>
              <strong>{removing.name}</strong>
            </p>
            <p>O material volta a ficar sem preço nesta empresa. Você pode definir o preço de novo quando quiser.</p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setRemoving(null)}>Cancelar</Button>
              <Button variant="danger" loading={remove.isPending} onClick={() => doRemove(removing)}>Remover preço</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

interface RowProps {
  material: CompanyMaterialPrice;
  canEdit: boolean;
  busy: boolean;
  onEdit: () => void;
  onRemove: () => void;
}

function MaterialRow({ material, canEdit, busy, onEdit, onRemove }: RowProps) {
  const price = material.price_cents_per_kg;
  return (
    <li className="flex flex-col gap-3 px-5 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="min-w-0 font-medium">{material.name}</p>
      <div className="flex flex-wrap items-center gap-3">
        {price === null ? (
          <Badge tone="warning">Sem preço</Badge>
        ) : (
          <span className="font-mono">{formatPricePerKg(price)}</span>
        )}
        {canEdit && (
          <span className="flex gap-2 sm:w-44 sm:justify-end">
            <Button variant="secondary" size="sm" disabled={busy} onClick={onEdit}>
              {price === null ? "Definir preço" : "Alterar"}
            </Button>
            {price !== null && (
              <Button variant="danger-ghost" size="sm" loading={busy} onClick={onRemove}>Remover</Button>
            )}
          </span>
        )}
      </div>
    </li>
  );
}

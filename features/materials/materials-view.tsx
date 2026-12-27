"use client";

import { Layers, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Loading } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { messageForError } from "@/lib/api/errors";
import type { Material } from "@/lib/api/types";
import { useDeactivateMaterial, useMaterials, useReactivateMaterial } from "./hooks";
import { countByState, deactivationWarning, dialogTitle, formatDensity, type MaterialDialog } from "./logic";
import { CreateMaterialForm, EditMaterialForm } from "./material-form";

const columns = "md:grid-cols-[minmax(0,1fr)_9rem_8rem_15rem]";

export function MaterialsView() {
  const { data, isPending, isError, error, refetch, isFetching } = useMaterials();
  const deactivate = useDeactivateMaterial();
  const reactivate = useReactivateMaterial();
  const [dialog, setDialog] = useState<MaterialDialog | null>(null);

  const close = () => setDialog(null);

  const doDeactivate = (material: Material) =>
    deactivate.mutate(material.uuid, {
      onSuccess: () => toast.success(`${material.name} foi desativado.`),
      onError: (e) => toast.error(messageForError(e)),
      onSettled: close,
    });

  const doReactivate = (material: Material) =>
    reactivate.mutate(material.uuid, {
      onSuccess: () => toast.success(`${material.name} foi reativado.`),
      onError: (e) => toast.error(messageForError(e)),
    });

  const counts = data ? countByState(data) : null;

  return (
    <div className="animate-rise flex flex-col gap-6">
      <PageHeader
        title="Materiais"
        description={
          counts
            ? `${counts.active} ${counts.active === 1 ? "ativo" : "ativos"} e ${counts.deactivated} ${counts.deactivated === 1 ? "desativado" : "desativados"}. Todas as empresas usam este catálogo.`
            : "O catálogo de materiais que todas as empresas usam."
        }
        action={
          <Button onClick={() => setDialog({ kind: "create" })}>
            <Plus size={16} aria-hidden /> Novo material
          </Button>
        }
      />

      {isPending ? (
        <Loading />
      ) : isError ? (
        <ErrorState message={messageForError(error)} onRetry={() => refetch()} retrying={isFetching} />
      ) : data.length === 0 ? (
        <Card>
          <EmptyState
            Icon={Layers}
            title="Nenhum material cadastrado"
            description="Cadastre o primeiro material para que as empresas possam usá-lo."
          />
        </Card>
      ) : (
        <Card>
          <div aria-hidden className={`hidden gap-4 border-b border-line bg-canvas px-5 py-2 text-xs font-medium text-muted md:grid ${columns}`}>
            <span>Material</span>
            <span>Densidade</span>
            <span>Estado</span>
            <span />
          </div>
          <ul className="divide-y divide-line">
            {data.map((m) => (
              <li key={m.uuid} className={`grid items-center gap-x-4 gap-y-2 px-5 py-3 text-sm hover:bg-canvas/60 ${columns}`}>
                <div className={`min-w-0 ${m.active ? "" : "text-muted"}`}>
                  <h2 className="font-medium">{m.name}</h2>
                  <p className="font-mono text-[13px] text-muted">{m.key}</p>
                </div>
                <p className="font-mono text-[13px] text-muted">{formatDensity(m.density_kg_m3)} kg/m³</p>
                <span>
                  <Badge tone={m.active ? "success" : "neutral"}>{m.active ? "Ativo" : "Desativado"}</Badge>
                </span>
                <div className="flex gap-2 md:justify-end">
                  <Button variant="secondary" size="sm" onClick={() => setDialog({ kind: "edit", material: m })}>
                    Editar
                  </Button>
                  {m.active ? (
                    <Button variant="danger-ghost" size="sm" onClick={() => setDialog({ kind: "deactivate", material: m })}>
                      Desativar
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={reactivate.isPending && reactivate.variables === m.uuid}
                      onClick={() => doReactivate(m)}
                    >
                      Reativar
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal open={dialog !== null} onClose={close} title={dialog ? dialogTitle(dialog) : ""}>
        {dialog && (
          <DialogBody dialog={dialog} onDone={close} onConfirmDeactivate={doDeactivate} deactivating={deactivate.isPending} />
        )}
      </Modal>
    </div>
  );
}

interface DialogBodyProps {
  dialog: MaterialDialog;
  onDone: () => void;
  onConfirmDeactivate: (material: Material) => void;
  deactivating: boolean;
}

function DialogBody({ dialog, onDone, onConfirmDeactivate, deactivating }: DialogBodyProps) {
  switch (dialog.kind) {
    case "create":
      return <CreateMaterialForm onDone={onDone} />;
    case "edit":
      return <EditMaterialForm material={dialog.material} onDone={onDone} />;
    case "deactivate":
      return (
        <div className="flex flex-col gap-4 text-sm">
          <p>{deactivationWarning(dialog.material)}</p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={onDone}>Cancelar</Button>
            <Button variant="danger" loading={deactivating} onClick={() => onConfirmDeactivate(dialog.material)}>
              Desativar
            </Button>
          </div>
        </div>
      );
    default: {
      const unreachable: never = dialog;
      return unreachable;
    }
  }
}

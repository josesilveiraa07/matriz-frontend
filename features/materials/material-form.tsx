"use client";

import { Form, Formik } from "formik";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { messageForError } from "@/lib/api/errors";
import type { Material } from "@/lib/api/types";
import { useCreateMaterial, useUpdateMaterial } from "./hooks";
import {
  formatDensity,
  materialCreateSchema,
  materialEditSchema,
  materialFieldErrors,
  toCreatePayload,
  toEditPayload,
} from "./logic";

const densityHint = "Em kg/m³. Exemplo: 7.850 ou 7850,5.";

export function CreateMaterialForm({ onDone }: { onDone: () => void }) {
  const create = useCreateMaterial();

  return (
    <Formik
      initialValues={{ name: "", key: "", density: "" }}
      validationSchema={materialCreateSchema}
      onSubmit={async (values, { setErrors, setStatus }) => {
        setStatus(null);
        try {
          const created = await create.mutateAsync(toCreatePayload(values));
          toast.success(`${created.name} foi cadastrado.`);
          onDone();
        } catch (error) {
          setErrors(materialFieldErrors(error));
          setStatus(messageForError(error));
        }
      }}
    >
      {({ status, isSubmitting }) => (
        <Form noValidate className="flex flex-col gap-4">
          <FormAlert message={status} />
          <Field name="name" label="Nome" placeholder="Ex.: Aço inoxidável" />
          <Field
            name="key"
            label="Chave"
            mono
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="aco_inoxidavel"
            hint="Identifica o material nas regras de peso. Não pode ser alterada depois."
          />
          <Field name="density" label="Densidade (kg/m³)" mono inputMode="decimal" placeholder="7.850" hint={densityHint} />
          <div className="mt-2 flex justify-end gap-3">
            <Button variant="secondary" onClick={onDone}>Cancelar</Button>
            <Button type="submit" loading={isSubmitting}>Cadastrar material</Button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

export function EditMaterialForm({ material, onDone }: { material: Material; onDone: () => void }) {
  const update = useUpdateMaterial();

  return (
    <Formik
      initialValues={{ name: material.name, density: formatDensity(material.density_kg_m3) }}
      validationSchema={materialEditSchema}
      onSubmit={async (values, { setErrors, setStatus }) => {
        setStatus(null);
        try {
          const updated = await update.mutateAsync({ uuid: material.uuid, payload: toEditPayload(values) });
          toast.success(`${updated.name} foi atualizado.`);
          onDone();
        } catch (error) {
          setErrors(materialFieldErrors(error));
          setStatus(messageForError(error));
        }
      }}
    >
      {({ status, isSubmitting }) => (
        <Form noValidate className="flex flex-col gap-4">
          <FormAlert message={status} />
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-ink">Chave</span>
            <p className="font-mono text-sm text-muted">{material.key}</p>
            <p className="text-xs text-muted">A chave não pode ser alterada.</p>
          </div>
          <Field name="name" label="Nome" />
          <Field name="density" label="Densidade (kg/m³)" mono inputMode="decimal" hint={densityHint} />
          <div className="mt-2 flex justify-end gap-3">
            <Button variant="secondary" onClick={onDone}>Cancelar</Button>
            <Button type="submit" loading={isSubmitting}>Salvar alterações</Button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

"use client";

import { Form, Formik } from "formik";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { fieldErrors, messageForError } from "@/lib/api/errors";
import { companySchema } from "@/lib/api/schemas";
import { maskCnpj } from "@/lib/cnpj";
import { recordInvitation } from "@/features/invitations/sent";
import { useCreateCompany } from "./hooks";

export function CompanyForm({ onDone }: { onDone: () => void }) {
  const create = useCreateCompany();
  const client = useQueryClient();

  return (
    <Formik
      initialValues={{ name: "", cnpj: "", admin_email: "" }}
      validationSchema={companySchema}
      onSubmit={async (values, { setErrors, setStatus }) => {
        setStatus(null);
        try {
          const created = await create.mutateAsync(values);
          if (created.invitation) {
            recordInvitation(client, {
              uuid: created.invitation.uuid,
              companyUuid: created.uuid,
              companyName: created.name,
              email: values.admin_email.trim(),
              status: created.invitation.status ?? "pending",
              expiresAt: null,
            });
          }
          toast.success(`${created.name} entrou na oficina!`);
          onDone();
        } catch (error) {
          setErrors(fieldErrors(error));
          setStatus(messageForError(error));
        }
      }}
    >
      {({ status, isSubmitting }) => (
        <Form noValidate className="flex flex-col gap-4">
          <FormAlert message={status} />
          <Field name="name" label="Nome da empresa" placeholder="Ferramentaria Silva LTDA" autoComplete="organization" />
          <Field name="cnpj" label="CNPJ" mono inputMode="numeric" placeholder="00.000.000/0000-00" format={maskCnpj} />
          <Field name="admin_email" type="email" label="E-mail do admin (opcional)" hint="Se informado, já enviamos o convite." />
          <div className="mt-2 flex justify-end gap-3">
            <Button variant="ghost" onClick={onDone}>Cancelar</Button>
            <Button type="submit" loading={isSubmitting}>Cadastrar empresa</Button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

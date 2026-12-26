"use client";

import { Form, Formik } from "formik";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { useInviteAdmin } from "@/features/companies/hooks";
import { fieldErrors, messageForError } from "@/lib/api/errors";
import { inviteSchema } from "@/lib/api/schemas";
import type { Company } from "@/lib/api/types";
import { recordInvitation } from "./sent";

export function InviteForm({ company, onDone }: { company: Company; onDone: () => void }) {
  const invite = useInviteAdmin(company.uuid);
  const client = useQueryClient();

  return (
    <Formik
      initialValues={{ email: "" }}
      validationSchema={inviteSchema}
      onSubmit={async (values, { setErrors, setStatus }) => {
        setStatus(null);
        try {
          const inv = await invite.mutateAsync(values);
          recordInvitation(client, {
            uuid: inv.uuid,
            companyUuid: company.uuid,
            companyName: company.name,
            email: inv.email,
            status: inv.status,
            expiresAt: inv.expires_at,
          });
          toast.success(`Convite enviado para ${inv.email}`);
          onDone();
        } catch (error) {
          setErrors(fieldErrors(error));
          setStatus(messageForError(error));
        }
      }}
    >
      {({ status, isSubmitting }) => (
        <Form noValidate className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            Quem receber o convite vira administrador de <strong className="text-ink">{company.name}</strong>.
          </p>
          <FormAlert message={status} />
          <Field name="email" type="email" label="E-mail do novo admin" autoComplete="off" />
          <div className="mt-2 flex justify-end gap-3">
            <Button variant="secondary" onClick={onDone}>Cancelar</Button>
            <Button type="submit" loading={isSubmitting}>Enviar convite</Button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

"use client";

import { Form, Formik } from "formik";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Card, CardHeader } from "@/components/ui/card";
import { FormAlert, SuccessAlert } from "@/components/ui/form-alert";
import { PageHeader } from "@/components/ui/page-header";
import { useCurrentUser } from "@/features/company-auth/hooks";
import { messageForError } from "@/lib/api/errors";
import { roleLabel } from "@/lib/auth/roles";
import { useChangePassword } from "./hooks";
import { changePasswordSchema, describePasswordFailure, EMPTY_PASSWORD_VALUES, MIN_PASSWORD_LENGTH } from "./logic";

export function AccountView() {
  const { data: user } = useCurrentUser();
  const change = useChangePassword();
  const [failure, setFailure] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  return (
    <div className="animate-rise flex max-w-xl flex-col gap-6">
      <PageHeader
        title="Minha conta"
        description={user ? `${user.name} · ${user.email} · ${roleLabel(user.role)}` : undefined}
      />

      <Card>
        <CardHeader title="Trocar senha" />
        <div className="flex flex-col gap-4 p-5">
        {done ? <SuccessAlert>Senha alterada. Você continua conectado neste dispositivo; as outras sessões foram encerradas.</SuccessAlert> : null}
        <Formik
          initialValues={EMPTY_PASSWORD_VALUES}
          validationSchema={changePasswordSchema}
          onSubmit={async (values, { setErrors, resetForm }) => {
            setFailure(null);
            setDone(false);
            try {
              await change.mutateAsync({ current_password: values.current_password, new_password: values.new_password });
              resetForm({ values: EMPTY_PASSWORD_VALUES });
              setDone(true);
              toast.success("Senha alterada. As outras sessões foram encerradas.");
            } catch (error) {
              const result = describePasswordFailure(error, messageForError(error));
              setErrors(result.fields);
              setFailure(result.message);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form noValidate className="flex flex-col gap-4">
              <FormAlert message={failure} />
              <Field name="current_password" type="password" label="Senha atual" autoComplete="current-password" />
              <Field
                name="new_password"
                type="password"
                label="Nova senha"
                autoComplete="new-password"
                hint={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres.`}
              />
              <Field name="confirm" type="password" label="Confirmar nova senha" autoComplete="new-password" />
              <p className="text-xs text-muted">Ao trocar a senha, os outros dispositivos conectados serão desconectados.</p>
              <div className="flex justify-end">
                <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>Trocar senha</Button>
              </div>
            </Form>
          )}
        </Formik>
        </div>
      </Card>
    </div>
  );
}

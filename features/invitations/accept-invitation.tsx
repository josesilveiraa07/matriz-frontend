"use client";

import { Form, Formik } from "formik";
import { CheckCircle2, MailX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { Card } from "@/components/ui/card";
import { Loading } from "@/components/ui/spinner";
import { fieldErrors, messageForError } from "@/lib/api/errors";
import { acceptInvitationSchema, passwordStrength } from "@/lib/api/schemas";
import { useAcceptInvitation, useInvitationPreview } from "./hooks";

const strengthLabels = ["Muito fraca", "Fraca", "Ok", "Boa", "Forte"];

export function AcceptInvitation({ token }: { token: string }) {
  const preview = useInvitationPreview(token);
  const accept = useAcceptInvitation(token);

  if (preview.isPending) return <Loading label="Conferindo o convite..." />;

  if (preview.isError) {
    return (
      <Card className="flex flex-col items-center gap-3 p-8 text-center">
        <MailX size={32} aria-hidden className="text-danger" />
        <h1 className="text-xl font-semibold">Convite indisponível</h1>
        <p className="text-sm text-muted">Ele pode ter expirado, sido revogado ou já utilizado. {messageForError(preview.error)}</p>
      </Card>
    );
  }

  if (accept.isSuccess) {
    return (
      <Card className="flex flex-col items-center gap-3 p-8 text-center">
        <CheckCircle2 size={36} aria-hidden className="text-success" />
        <h1 className="text-xl font-semibold">Conta criada, {accept.data.name.split(" ")[0]}</h1>
        <p className="text-sm text-muted">Sua conta de administrador de {preview.data.company_name} está pronta. O painel da empresa chega em breve.</p>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <p className="mb-1 text-[13px] text-muted">Convite para administrar</p>
      <h1 className="mb-1 text-2xl font-semibold">{preview.data.company_name}</h1>
      <p className="mb-6 text-sm text-muted">
        Crie seu acesso como <span className="font-mono">{preview.data.email}</span>.
      </p>
      <Formik
        initialValues={{ name: "", password: "", confirm: "" }}
        validationSchema={acceptInvitationSchema}
        onSubmit={async (values, { setErrors, setStatus }) => {
          setStatus(null);
          try {
            await accept.mutateAsync({ name: values.name.trim(), password: values.password });
          } catch (error) {
            setErrors(fieldErrors(error));
            setStatus(messageForError(error));
          }
        }}
      >
        {({ values, status, isSubmitting }) => {
          const score = passwordStrength(values.password);
          return (
            <Form noValidate className="flex flex-col gap-4">
              <FormAlert message={status} />
              <Field name="name" label="Seu nome" autoComplete="name" />
              <Field name="password" type="password" label="Senha" autoComplete="new-password" />
              <div aria-live="polite" className="-mt-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((n) => (
                    <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors ${score >= n ? (score < 3 ? "bg-warning" : "bg-success") : "bg-line"}`} />
                  ))}
                </div>
                {values.password && <p className="mt-1 text-xs text-muted">{strengthLabels[score]}</p>}
              </div>
              <Field name="confirm" type="password" label="Confirmar senha" autoComplete="new-password" />
              <Button type="submit" loading={isSubmitting} size="lg" className="mt-2 w-full">Aceitar convite</Button>
            </Form>
          );
        }}
      </Formik>
    </Card>
  );
}

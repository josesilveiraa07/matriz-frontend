"use client";

import { Form, Formik } from "formik";
import { CheckCircle2, MailX } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { LoadingBench } from "@/components/ui/spinner";
import { TagCard } from "@/components/ui/tag-card";
import { fieldErrors, messageForError } from "@/lib/api/errors";
import { acceptInvitationSchema, passwordStrength } from "@/lib/api/schemas";
import { useAcceptInvitation, useInvitationPreview } from "./hooks";

const strengthLabels = ["Muito fraca", "Fraca", "Ok", "Boa", "Forte"];

function Confetti() {
  const bits = ["⚙", "🔩", "🔧", "⚙", "🔩", "🛠", "⚙", "🔩"];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute text-xl"
          initial={{ y: 0, x: 0, opacity: 1, rotate: 0 }}
          animate={{ y: 120 + (i % 3) * 30, x: (i - 3.5) * 30, opacity: 0, rotate: 360 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        >
          {b}
        </motion.span>
      ))}
    </div>
  );
}

export function AcceptInvitation({ token }: { token: string }) {
  const preview = useInvitationPreview(token);
  const accept = useAcceptInvitation(token);

  if (preview.isPending) return <LoadingBench label="Conferindo o convite..." />;

  if (preview.isError) {
    return (
      <TagCard className="flex flex-col items-center gap-3 p-8 text-center">
        <MailX size={40} className="text-clay-deep" />
        <h1 className="text-2xl font-bold">Convite indisponível</h1>
        <p className="text-sm text-ink-soft">Ele pode ter expirado, sido revogado ou já utilizado. {messageForError(preview.error)}</p>
      </TagCard>
    );
  }

  if (accept.isSuccess) {
    return (
      <TagCard className="relative flex flex-col items-center gap-3 overflow-hidden p-8 text-center">
        <Confetti />
        <CheckCircle2 size={44} className="text-sage-deep" />
        <h1 className="text-3xl font-extrabold">Bem-vindo à oficina, {accept.data.name.split(" ")[0]}!</h1>
        <p className="text-sm text-ink-soft">Sua conta de administrador de {preview.data.company_name} está pronta. O painel da empresa chega em breve.</p>
      </TagCard>
    );
  }

  return (
    <TagCard className="p-8">
      <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">Convite</p>
      <h1 className="mb-1 text-3xl font-extrabold">{preview.data.company_name}</h1>
      <p className="mb-6 text-sm text-ink-soft">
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
                    <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors ${score >= n ? (score < 3 ? "bg-amber" : "bg-sage") : "bg-line"}`} />
                  ))}
                </div>
                {values.password && <p className="mt-1 text-xs text-ink-soft">{strengthLabels[score]}</p>}
              </div>
              <Field name="confirm" type="password" label="Confirmar senha" autoComplete="new-password" />
              <Button type="submit" loading={isSubmitting} className="mt-2 w-full">Aceitar convite</Button>
            </Form>
          );
        }}
      </Formik>
    </TagCard>
  );
}

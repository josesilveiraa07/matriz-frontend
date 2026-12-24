"use client";

import { Form, Formik } from "formik";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { fieldErrors, messageForError } from "@/lib/api/errors";
import { userInviteSchema } from "@/lib/api/schemas";
import type { CompanyUser, UserInvitation } from "@/lib/api/types";
import { ROLE_LABELS, roleLabel } from "@/lib/auth/roles";
import { useInviteUser } from "./hooks";
import { ASSIGNABLE_ROLES, describeUserFailure, type UserFailure } from "./logic";

interface Props {
  users: readonly CompanyUser[];
  onReactivate: (user: CompanyUser) => void;
  onDone: () => void;
}

export function InviteUserForm({ users, onReactivate, onDone }: Props) {
  const invite = useInviteUser();
  const [sent, setSent] = useState<UserInvitation | null>(null);
  const [failure, setFailure] = useState<UserFailure | null>(null);

  if (sent) {
    return (
      <div className="flex flex-col gap-4">
        <p className="font-semibold">Convite enviado!</p>
        <div className="rounded-xl border-2 border-dashed border-steel p-4 text-sm">
          <p className="font-semibold">{sent.email}</p>
          <p className="text-ink-soft">
            {roleLabel(sent.role)} · pendente · expira em {new Date(sent.expires_at).toLocaleDateString("pt-BR")}
          </p>
        </div>
        <div className="flex justify-end"><Button onClick={onDone}>Fechar</Button></div>
      </div>
    );
  }

  return (
    <Formik
      initialValues={{ email: "", role: "estimator" }}
      validationSchema={userInviteSchema}
      onSubmit={async (values, { setErrors }) => {
        setFailure(null);
        try {
          const inv = await invite.mutateAsync(values);
          toast.success(`Convite enviado para ${inv.email}`);
          setSent(inv);
        } catch (error) {
          setErrors(fieldErrors(error));
          setFailure(describeUserFailure(error, messageForError(error), { email: values.email, users }));
        }
      }}
    >
      {({ isSubmitting, getFieldProps }) => (
        <Form noValidate className="flex flex-col gap-4">
          <FormAlert message={failure?.message ?? null} />
          {failure?.kind === "reactivate" && failure.user && (
            <Button variant="ghost" onClick={() => failure.user && onReactivate(failure.user)}>
              Reativar {failure.user.name}
            </Button>
          )}
          <Field name="email" type="email" label="E-mail" autoComplete="off" />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="invite-role" className="text-sm font-semibold text-ink">Perfil</label>
            <select
              id="invite-role"
              {...getFieldProps("role")}
              className="w-full rounded-xl border-2 border-line bg-white/70 px-3.5 py-2.5 text-[15px] focus:border-sage-deep focus:outline-none"
            >
              {ASSIGNABLE_ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
          </div>
          <div className="mt-2 flex justify-end gap-3">
            <Button variant="ghost" onClick={onDone}>Cancelar</Button>
            <Button type="submit" loading={isSubmitting}>Enviar convite</Button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

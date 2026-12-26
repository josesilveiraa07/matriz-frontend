"use client";

import { Form, Formik } from "formik";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { fieldErrors, messageForError } from "@/lib/api/errors";
import { loginSchema } from "@/lib/api/schemas";
import { useCompanyLogin } from "./hooks";

export function CompanyLoginForm({ next }: { next: string }) {
  const login = useCompanyLogin();

  return (
    <Formik
      initialValues={{ email: "", password: "" }}
      validationSchema={loginSchema}
      onSubmit={async (values, { setErrors, setStatus }) => {
        setStatus(null);
        try {
          await login.mutateAsync({ email: values.email.trim(), password: values.password });
          // Hard navigation: `next` was sanitised on the server (internal path only).
          window.location.assign(next);
        } catch (error) {
          setErrors(fieldErrors(error));
          setStatus(messageForError(error));
        }
      }}
    >
      {({ status, isSubmitting }) => (
        <Form noValidate className="flex flex-col gap-4">
          <FormAlert message={status} />
          <Field name="email" type="email" label="E-mail" autoComplete="username" />
          <Field name="password" type="password" label="Senha" autoComplete="current-password" />
          <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full">
            Entrar
          </Button>
        </Form>
      )}
    </Formik>
  );
}

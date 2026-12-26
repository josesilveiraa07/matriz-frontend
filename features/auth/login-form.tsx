"use client";

import { Form, Formik } from "formik";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { fieldErrors, messageForError } from "@/lib/api/errors";
import { loginSchema } from "@/lib/api/schemas";
import { useLogin } from "./hooks";

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();

  return (
    <Formik
      initialValues={{ email: "", password: "" }}
      validationSchema={loginSchema}
      onSubmit={async (values, { setErrors, setStatus }) => {
        setStatus(null);
        try {
          await login.mutateAsync({ email: values.email.trim(), password: values.password });
          router.replace("/");
          router.refresh();
        } catch (error) {
          setErrors(fieldErrors(error));
          setStatus(messageForError(error));
        }
      }}
    >
      {({ status, isSubmitting }) => (
        <Form noValidate className="flex flex-col gap-4">
          <FormAlert message={status} />
          <Field name="email" type="email" label="E-mail" autoComplete="username" placeholder="admin@matriz.com" />
          <Field name="password" type="password" label="Senha" autoComplete="current-password" />
          <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full">
            Entrar
          </Button>
        </Form>
      )}
    </Formik>
  );
}

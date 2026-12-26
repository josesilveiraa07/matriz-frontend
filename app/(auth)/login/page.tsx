import type { Metadata } from "next";
import { AuthLayout } from "@/components/shell/auth-layout";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Entrar | Matriz" };

export default function LoginPage() {
  return (
    <AuthLayout area="Plataforma" title="Administração da plataforma" description="Acesso restrito à operação do sistema.">
      <LoginForm />
    </AuthLayout>
  );
}

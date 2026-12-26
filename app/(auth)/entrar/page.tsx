import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "@/components/shell/auth-layout";
import { CompanyLoginForm } from "@/features/company-auth/company-login-form";
import { safeCompanyNext } from "@/lib/auth/redirect";

export const metadata: Metadata = { title: "Entrar | Matriz" };

// searchParams is runtime data: read it inside <Suspense> (Cache Components).
async function LoginCard({ searchParams }: Pick<PageProps<"/entrar">, "searchParams">) {
  const { next } = await searchParams;
  const target = safeCompanyNext(Array.isArray(next) ? next[0] : next);
  return <CompanyLoginForm next={target} />;
}

export default function CompanyLoginPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <AuthLayout area="Empresa" title="Acesse sua conta" description="Use o e-mail e a senha do seu cadastro na empresa.">
      <Suspense fallback={null}>
        <LoginCard searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { BenchIllustration } from "@/components/ui/bench-illustration";
import { Logo } from "@/components/ui/logo";
import { TagCard } from "@/components/ui/tag-card";
import { CompanyLoginForm } from "@/features/company-auth/company-login-form";
import { safeInternalPath } from "@/lib/auth/redirect";

export const metadata: Metadata = { title: "Entrar | Matriz" };

// searchParams is runtime data: read it inside <Suspense> (Cache Components).
async function LoginCard({ searchParams }: Pick<PageProps<"/entrar">, "searchParams">) {
  const { next } = await searchParams;
  const target = safeInternalPath(Array.isArray(next) ? next[0] : next);
  return <CompanyLoginForm next={target} />;
}

export default function CompanyLoginPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden border-r-2 border-dashed border-steel lg:block">
        <div className="absolute left-10 top-8"><Logo size="lg" /></div>
        <div className="absolute inset-x-0 top-24 bottom-24"><BenchIllustration /></div>
        <p className="absolute bottom-10 left-10 max-w-sm font-display text-2xl font-semibold leading-tight text-ink/80">
          Cada ferramenta no seu lugar. Cada empresa no seu orçamento.
        </p>
      </section>
      <section className="grid place-items-center p-6">
        <TagCard className="w-full max-w-md p-8 sm:p-10">
          <div className="mb-6 lg:hidden"><Logo /></div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">Acesso da empresa</p>
          <h1 className="mb-6 text-4xl font-extrabold">Entre na sua oficina.</h1>
          <Suspense fallback={null}>
            <LoginCard searchParams={searchParams} />
          </Suspense>
        </TagCard>
      </section>
    </main>
  );
}

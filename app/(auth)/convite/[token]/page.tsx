import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { Loading } from "@/components/ui/spinner";
import { AcceptInvitation } from "@/features/invitations/accept-invitation";

export const metadata: Metadata = { title: "Convite | Matriz" };

async function InvitationContent({ params }: Pick<PageProps<"/convite/[token]">, "params">) {
  const { token } = await params;
  return <AcceptInvitation token={token} />;
}

export default function InvitationPage({ params }: PageProps<"/convite/[token]">) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="animate-rise w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <Suspense fallback={<Loading label="Conferindo o convite..." />}>
          <InvitationContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { LoadingBench } from "@/components/ui/spinner";
import { AcceptInvitation } from "@/features/invitations/accept-invitation";

export const metadata: Metadata = { title: "Convite | Matriz" };

async function InvitationContent({ params }: Pick<PageProps<"/convite/[token]">, "params">) {
  const { token } = await params;
  return <AcceptInvitation token={token} />;
}

export default function InvitationPage({ params }: PageProps<"/convite/[token]">) {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo size="lg" /></div>
        <Suspense fallback={<LoadingBench label="Conferindo o convite..." />}>
          <InvitationContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

import type { ReactNode } from "react";
import { BfcacheGuard } from "@/components/shell/bfcache-guard";
import { CompanySidebar } from "@/components/shell/company-sidebar";

export default function CompanyLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <BfcacheGuard />
      <CompanySidebar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 md:px-10">{children}</main>
    </div>
  );
}

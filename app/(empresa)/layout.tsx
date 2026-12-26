import type { ReactNode } from "react";
import { BfcacheGuard } from "@/components/shell/bfcache-guard";
import { CompanySidebar } from "@/components/shell/company-sidebar";

export default function CompanyLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <BfcacheGuard />
      <CompanySidebar />
      <main className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-4 py-6 md:px-10 md:py-9">{children}</main>
    </div>
  );
}

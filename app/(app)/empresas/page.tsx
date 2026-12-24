import type { Metadata } from "next";
import { CompaniesView } from "@/features/companies/companies-view";

export const metadata: Metadata = { title: "Empresas | Matriz" };

export default function CompaniesPage() {
  return <CompaniesView />;
}

import type { Metadata } from "next";
import { CompanyHome } from "@/features/company-auth/company-home";

export const metadata: Metadata = { title: "Início | Matriz" };

export default function CompanyHomePage() {
  return <CompanyHome />;
}

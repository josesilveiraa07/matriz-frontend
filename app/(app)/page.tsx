import type { Metadata } from "next";
import { Overview } from "@/features/companies/overview";

export const metadata: Metadata = { title: "Visão geral | Matriz" };

export default function HomePage() {
  return <Overview />;
}

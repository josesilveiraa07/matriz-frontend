import type { Metadata } from "next";
import { OrcamentosView } from "@/features/orcamentos/orcamentos-view";

export const metadata: Metadata = { title: "Orçamentos | Matriz" };

export default function OrcamentosPage() {
  return <OrcamentosView />;
}

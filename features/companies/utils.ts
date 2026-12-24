import { maskCnpj } from "@/lib/cnpj";

export const formatCnpj = maskCnpj;

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

export function isThisWeek(iso: string): boolean {
  return Date.now() - new Date(iso).getTime() < 7 * 86_400_000;
}

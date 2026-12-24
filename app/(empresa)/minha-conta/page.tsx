import type { Metadata } from "next";
import { AccountView } from "@/features/account/account-view";

export const metadata: Metadata = { title: "Minha conta | Matriz" };

export default function AccountPage() {
  return <AccountView />;
}

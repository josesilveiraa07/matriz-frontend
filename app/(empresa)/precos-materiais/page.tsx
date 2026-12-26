import type { Metadata } from "next";
import { MaterialPricesView } from "@/features/material-prices/material-prices-view";

export const metadata: Metadata = { title: "Preços de materiais | Matriz" };

export default function MaterialPricesPage() {
  return <MaterialPricesView />;
}

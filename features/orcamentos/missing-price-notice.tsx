"use client";

import Link from "next/link";
import { WarningAlert } from "@/components/ui/form-alert";
import { useCurrentUser } from "@/features/company-auth/hooks";
import { useMaterialPrices } from "@/features/material-prices/hooks";
import { missingPriceWarning } from "./logic";

/** Before the file is sent: tells who sees prices that Materials without price will leave the Prévia incomplete. */
export function MissingPriceNotice() {
  const role = useCurrentUser().data?.role ?? "";
  const warning = missingPriceWarning(role, useMaterialPrices().data);
  if (!warning) return null;

  return (
    <WarningAlert>
      {warning.message}.{" "}
      {warning.linkToPrices ? (
        <Link href="/precos-materiais" className="font-medium underline underline-offset-2">
          Cadastrar preços
        </Link>
      ) : null}
    </WarningAlert>
  );
}

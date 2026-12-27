"use client";

import Link from "next/link";
import { WarningAlert } from "@/components/ui/form-alert";
import { useCurrentUser } from "@/features/company-auth/hooks";
import { useMaterialPrices } from "@/features/material-prices/hooks";
import { missingPriceWarning, shouldLoadMaterialPrices } from "./logic";

/** Before the file is sent: tells who sees prices that Materials without price will leave the Prévia incomplete. */
export function MissingPriceNotice() {
  const role = useCurrentUser().data?.role;
  const prices = useMaterialPrices({ enabled: shouldLoadMaterialPrices(role) });
  const warning = role === undefined ? null : missingPriceWarning(role, prices.data);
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

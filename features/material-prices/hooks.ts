"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { CompanyMaterialPrice } from "@/lib/api/types";
import { replaceByUuid } from "@/lib/collections";
import { qk } from "@/lib/query/keys";

/** `enabled: false` keeps the request from being sent, for who may not view prices. */
export function useMaterialPrices({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: qk.materialPrices,
    enabled,
    queryFn: ({ signal }) => apiFetch<CompanyMaterialPrice[]>("/empresa/materials", { signal }),
  });
}

function usePriceMutation<V>(call: (variables: V) => Promise<CompanyMaterialPrice>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: call,
    onSuccess: (updated) => {
      client.setQueryData<CompanyMaterialPrice[]>(qk.materialPrices, (old) =>
        old ? replaceByUuid(old, updated) : old,
      );
    },
    onSettled: () => client.invalidateQueries({ queryKey: qk.materialPrices }),
  });
}

export function useSetMaterialPrice() {
  return usePriceMutation((v: { uuid: string; cents: number }) =>
    apiFetch<CompanyMaterialPrice>(`/empresa/materials/${v.uuid}/price`, {
      method: "PUT",
      body: { price_cents_per_kg: v.cents },
    }),
  );
}

export function useRemoveMaterialPrice() {
  return usePriceMutation((uuid: string) =>
    apiFetch<CompanyMaterialPrice>(`/empresa/materials/${uuid}/price`, { method: "DELETE" }),
  );
}

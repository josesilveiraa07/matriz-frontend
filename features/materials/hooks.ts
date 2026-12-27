"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { Material } from "@/lib/api/types";
import { replaceByUuid } from "@/lib/collections";
import { qk } from "@/lib/query/keys";
import { sortMaterials, type MaterialCreatePayload, type MaterialEditPayload } from "./logic";

export function useMaterials() {
  return useQuery({
    queryKey: qk.platformMaterials,
    queryFn: ({ signal }) => apiFetch<Material[]>("/platform/materials", { signal }),
  });
}

function useMaterialMutation<V>(call: (variables: V) => Promise<Material>, merge: (old: Material[], saved: Material) => Material[]) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: call,
    onSuccess: (saved) => {
      client.setQueryData<Material[]>(qk.platformMaterials, (old) => (old ? merge(old, saved) : old));
    },
    onSettled: () => client.invalidateQueries({ queryKey: qk.platformMaterials }),
  });
}

export function useCreateMaterial() {
  return useMaterialMutation(
    (payload: MaterialCreatePayload) => apiFetch<Material>("/platform/materials", { method: "POST", body: payload }),
    (old, created) => sortMaterials([...old, created]),
  );
}

export function useUpdateMaterial() {
  return useMaterialMutation(
    (input: { uuid: string; payload: MaterialEditPayload }) =>
      apiFetch<Material>(`/platform/materials/${input.uuid}`, { method: "PUT", body: input.payload }),
    (old, updated) => sortMaterials(replaceByUuid(old, updated)),
  );
}

export function useDeactivateMaterial() {
  return useMaterialMutation(
    (uuid: string) => apiFetch<Material>(`/platform/materials/${uuid}/deactivation`, { method: "POST" }),
    replaceByUuid,
  );
}

export function useReactivateMaterial() {
  return useMaterialMutation(
    (uuid: string) => apiFetch<Material>(`/platform/materials/${uuid}/reactivation`, { method: "POST" }),
    replaceByUuid,
  );
}

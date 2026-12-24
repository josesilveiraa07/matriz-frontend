"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { Company, Invitation, OnboardedCompany } from "@/lib/api/types";
import { qk } from "@/lib/query/keys";
import { onlyDigits } from "@/lib/cnpj";

export function useCompanies() {
  return useQuery({
    queryKey: qk.companies.list(),
    queryFn: ({ signal }) => apiFetch<Company[]>("/platform/companies", { signal }),
  });
}

export function useCreateCompany() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; cnpj: string; admin_email?: string }) =>
      apiFetch<OnboardedCompany>("/platform/companies", {
        method: "POST",
        body: {
          name: input.name.trim(),
          cnpj: onlyDigits(input.cnpj),
          ...(input.admin_email?.trim() ? { admin_email: input.admin_email.trim() } : {}),
        },
      }),
    onSuccess: (created) => {
      client.setQueryData<Company[]>(qk.companies.list(), (old = []) => [
        { uuid: created.uuid, name: created.name, cnpj: created.cnpj, created_at: new Date().toISOString() },
        ...old,
      ]);
    },
    onSettled: () => client.invalidateQueries({ queryKey: qk.companies.all }),
  });
}

export function useInviteAdmin(companyUuid: string) {
  return useMutation({
    mutationFn: (input: { email: string }) =>
      apiFetch<Invitation>(`/platform/companies/${companyUuid}/invitations`, {
        method: "POST",
        body: { email: input.email.trim() },
      }),
  });
}

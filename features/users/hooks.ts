"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { CompanyUser, UserInvitation } from "@/lib/api/types";
import { qk } from "@/lib/query/keys";
import { replaceUser } from "./logic";

export function useCompanyUsers() {
  return useQuery({
    queryKey: qk.users,
    queryFn: ({ signal }) => apiFetch<CompanyUser[]>("/empresa/users", { signal }),
  });
}

export function useInviteUser() {
  return useMutation({
    mutationFn: (input: { email: string; role: string }) =>
      apiFetch<UserInvitation>("/empresa/users/invitations", {
        method: "POST",
        body: { email: input.email.trim(), role: input.role },
      }),
  });
}

function useUserMutation<V>(
  call: (variables: V) => Promise<CompanyUser>,
  currentUserUuid: string | undefined,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: call,
    onSuccess: (updated) => {
      client.setQueryData<CompanyUser[]>(qk.users, (old) => (old ? replaceUser(old, updated) : old));
      if (updated.uuid === currentUserUuid) client.invalidateQueries({ queryKey: qk.me });
    },
    onSettled: () => client.invalidateQueries({ queryKey: qk.users }),
  });
}

export function useChangeUserRole(currentUserUuid: string | undefined) {
  return useUserMutation(
    (v: { uuid: string; role: string }) =>
      apiFetch<CompanyUser>(`/empresa/users/${v.uuid}/role`, { method: "PUT", body: { role: v.role } }),
    currentUserUuid,
  );
}

export function useDeactivateUser(currentUserUuid: string | undefined) {
  return useUserMutation(
    (uuid: string) => apiFetch<CompanyUser>(`/empresa/users/${uuid}/deactivation`, { method: "POST" }),
    currentUserUuid,
  );
}

export function useReactivateUser(currentUserUuid: string | undefined) {
  return useUserMutation(
    (uuid: string) => apiFetch<CompanyUser>(`/empresa/users/${uuid}/deactivation`, { method: "DELETE" }),
    currentUserUuid,
  );
}

"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";

/**
 * The API has no "list invitations" endpoint, so invitations issued in this
 * browser session are tracked in the query cache (never refetched) to allow revoking.
 */
export interface SentInvitation {
  uuid: string;
  companyUuid: string;
  companyName: string;
  email: string;
  status: string;
  expiresAt: string | null;
}

export function useSentInvitations() {
  return useQuery<SentInvitation[]>({
    queryKey: qk.sentInvitations,
    queryFn: () => [],
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnMount: false,
  });
}

export function recordInvitation(client: QueryClient, entry: SentInvitation) {
  client.setQueryData<SentInvitation[]>(qk.sentInvitations, (old = []) => [
    entry,
    ...old.filter((i) => i.uuid !== entry.uuid),
  ]);
}

export function useRevokeInvitation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (uuid: string) =>
      apiFetch<{ uuid: string; status: string }>(`/platform/invitations/${uuid}`, { method: "DELETE" }),
    onMutate: async (uuid) => {
      await client.cancelQueries({ queryKey: qk.sentInvitations });
      const previous = client.getQueryData<SentInvitation[]>(qk.sentInvitations);
      client.setQueryData<SentInvitation[]>(qk.sentInvitations, (old = []) =>
        old.map((i) => (i.uuid === uuid ? { ...i, status: "revoked" } : i)),
      );
      return { previous };
    },
    onError: (_e, _uuid, ctx) => {
      if (ctx?.previous) client.setQueryData(qk.sentInvitations, ctx.previous);
    },
    onSuccess: (res) => {
      client.setQueryData<SentInvitation[]>(qk.sentInvitations, (old = []) =>
        old.map((i) => (i.uuid === res.uuid ? { ...i, status: res.status } : i)),
      );
    },
  });
}

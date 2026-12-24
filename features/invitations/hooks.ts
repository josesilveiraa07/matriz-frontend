"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { AcceptedInvitation, InvitationPreview } from "@/lib/api/types";
import { qk } from "@/lib/query/keys";

export function useInvitationPreview(token: string) {
  return useQuery({
    queryKey: qk.invitation(token),
    queryFn: ({ signal }) => apiFetch<InvitationPreview>(`/invitations/${encodeURIComponent(token)}`, { signal }),
    retry: (count, error) => !(error instanceof ApiError) && count < 1,
  });
}

export function useAcceptInvitation(token: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; password: string }) =>
      apiFetch<AcceptedInvitation>(`/invitations/${encodeURIComponent(token)}/accept`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => client.removeQueries({ queryKey: qk.invitation(token) }),
  });
}

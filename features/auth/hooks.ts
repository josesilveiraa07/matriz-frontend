"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";

export function useLogin() {
  return useMutation({
    mutationFn: (input: { email: string; password: string }) =>
      apiFetch<{ expires_at: string }>("/auth/login", { method: "POST", body: input }),
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch("/auth/logout", { method: "POST" }),
    onSettled: () => {
      client.clear();
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- hard reload intentionally resets all client state
    window.location.href = "/login";
    },
  });
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { CurrentUser } from "@/lib/api/types";
import { COMPANY_LOGIN_PATH } from "@/lib/auth/constants";
import { canAccess, menuForRole, type MenuEntry, type Role } from "@/lib/auth/roles";
import { qk } from "@/lib/query/keys";

export function useCompanyLogin() {
  return useMutation({
    mutationFn: (input: { email: string; password: string }) =>
      apiFetch<{ expires_at: string }>("/empresa/login", { method: "POST", body: input }),
  });
}

export function useCompanyLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch("/empresa/logout", { method: "POST" }),
    onSettled: () => {
      client.clear();
      window.location.href = COMPANY_LOGIN_PATH;
    },
  });
}

/**
 * The signed-in company user (GET /api/v1/me via the BFF). Reuse this for anything
 * that depends on who is logged in; it is cached under `qk.me`.
 */
export function useCurrentUser() {
  return useQuery({
    queryKey: qk.me,
    queryFn: ({ signal }) => apiFetch<CurrentUser>("/empresa/me", { signal }),
    staleTime: 5 * 60_000,
  });
}

export function useMenu(): { menu: MenuEntry[]; role: string | null } {
  const { data } = useCurrentUser();
  return { menu: data ? menuForRole(data.role) : [], role: data?.role ?? null };
}

export function useCan(allowed: readonly Role[]): boolean {
  const { data } = useCurrentUser();
  return data ? canAccess(data.role, allowed) : false;
}

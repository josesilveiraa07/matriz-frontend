"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";

export function useChangePassword() {
  return useMutation({
    // 204 sem corpo; o cliente já tolera resposta vazia.
    mutationFn: (input: { current_password: string; new_password: string }) =>
      apiFetch<null>("/empresa/me/password", { method: "PUT", body: input }),
  });
}

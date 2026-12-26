"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { WeightRequest } from "@/lib/api/types";

export function useSendWeightRequest() {
  return useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append("file", file);
      return apiFetch<WeightRequest>("/empresa/weight-requests", { method: "POST", body });
    },
  });
}

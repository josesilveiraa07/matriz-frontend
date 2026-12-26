"use client";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
  isServer,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { ApiError } from "@/lib/api/errors";
import { qk } from "./keys";
import { shouldRefreshMe, unauthenticatedRedirect } from "./session-errors";

function handleSessionError(error: unknown, client: QueryClient, queryKey?: readonly unknown[]) {
  if (isServer) return;
  const { pathname, search } = window.location;
  const loginUrl = unauthenticatedRedirect(error, { pathname, search });
  if (loginUrl) {
    client.clear();
    // Cookie was already cleared by the BFF; a hard navigation resets all state and
    // carries the current page in `next` so the company login can return to it.
    window.location.href = loginUrl;
    return;
  }
  if (shouldRefreshMe(error, pathname, queryKey)) void client.invalidateQueries({ queryKey: qk.me });
}

function makeQueryClient() {
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: (e, query) => handleSessionError(e, client, query.queryKey) }),
    mutationCache: new MutationCache({ onError: (e) => handleSessionError(e, client) }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: (count, error) => {
          if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
          return count < 2;
        },
      },
    },
  });
  return client;
}

let browserClient: QueryClient | undefined;

function getQueryClient() {
  if (isServer) return makeQueryClient();
  return (browserClient ??= makeQueryClient());
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(getQueryClient);
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--color-surface)",
            color: "var(--color-ink)",
            border: "1px solid var(--color-line-strong)",
            borderRadius: "var(--radius-md)",
            fontFamily: "var(--font-sans)",
          },
        }}
      />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

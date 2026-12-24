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

function handleUnauthenticated(error: unknown, client: QueryClient) {
  if (error instanceof ApiError && error.status === 401 && !isServer) {
    client.clear();
    // Cookie was already cleared by the BFF; a hard navigation resets all state.
    if (window.location.pathname !== "/login") // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- hard reload intentionally resets all client state
    window.location.href = "/login";
  }
}

function makeQueryClient() {
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: (e) => handleUnauthenticated(e, client) }),
    mutationCache: new MutationCache({ onError: (e) => handleUnauthenticated(e, client) }),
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
            background: "var(--tag)",
            color: "var(--ink)",
            border: "1.5px solid var(--line)",
            fontFamily: "var(--font-body)",
          },
        }}
      />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

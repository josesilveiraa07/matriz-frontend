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
import { COMPANY_LOGIN_PATH, PLATFORM_LOGIN_PATH } from "@/lib/auth/constants";
import { loginUrlFor } from "@/lib/auth/redirect";

function handleUnauthenticated(error: unknown, client: QueryClient) {
  if (error instanceof ApiError && error.status === 401 && !isServer) {
    const { pathname, search } = window.location;
    // Login screens call the API too (wrong credentials are not an expired session).
    if (pathname === PLATFORM_LOGIN_PATH || pathname === COMPANY_LOGIN_PATH) return;
    client.clear();
    // Cookie was already cleared by the BFF; a hard navigation resets all state and
    // carries the current page in `next` so the company login can return to it.
    window.location.href = loginUrlFor(pathname, search);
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

// src/providers/QueryProvider.tsx
import { QueryClient, QueryClientProvider, QueryKey, PlaceholderDataFunction } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ReactNode } from 'react';

// Configure query client with intelligent defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Smart staleTime based on query type
      staleTime: (query: { queryKey: QueryKey }) => {
        const queryKey = query.queryKey[0] as string;
        // Alerts: always fresh (10 seconds)
        if (queryKey === 'alerts') return 10_000;
        // Correlations: cache longer (5 minutes)
        if (queryKey.includes('correlations')) return 300_000;
        // Everything else: 30 seconds
        return 30_000;
      },
      gcTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
      retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      placeholderData: ((previousData: unknown) => previousData) as PlaceholderDataFunction<unknown>,
    },
    mutations: {
      retry: 1,
      onError: (error: unknown) => {
        console.error('Mutation error:', error);
      },
    },
  },
});

interface QueryProviderProps {
  children: ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
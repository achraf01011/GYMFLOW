import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { dataMode } from '@/shared/config/dataMode';
import { validateMockDomainData } from '@/shared/mocks/validateMockDomainData';
import { AuthProvider } from './AuthContext';

const queryClient = new QueryClient();

if (import.meta.env.DEV && dataMode === 'mock') validateMockDomainData();

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {children}
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </QueryClientProvider>
  );
}

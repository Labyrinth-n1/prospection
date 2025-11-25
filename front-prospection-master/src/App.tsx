import { AppRouting } from '@/routing/app-routing';
import { ThemeProvider } from 'next-themes';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import { LoadingBarContainer } from 'react-top-loading-bar';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/infrastructure/auth';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from '@/infrastructure/query/query-client';
import { ReminderNotification } from '@/presentation/components/reminders/ReminderNotification';

const { BASE_URL } = import.meta.env;

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          storageKey="vite-theme"
          enableSystem
          disableTransitionOnChange
          enableColorScheme
        >
          <HelmetProvider>
            <LoadingBarContainer>
              <BrowserRouter basename={BASE_URL}>
                <Toaster />
                <ReminderNotification />
                <AppRouting />
              </BrowserRouter>
            </LoadingBarContainer>
          </HelmetProvider>
        </ThemeProvider>
      </AuthProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

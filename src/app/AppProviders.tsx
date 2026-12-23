import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastRepositoryProvider } from '@/modules/podcasts/ui/context/PodcastRepositoryProvider';

interface AppProvidersProps {
  readonly queryClient: QueryClient;
  readonly repository: PodcastRepository;
  readonly children: ReactNode;
}

/** Everything the views read through context: the query cache and the podcast repository. */
export function AppProviders({ queryClient, repository, children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <PodcastRepositoryProvider repository={repository}>{children}</PodcastRepositoryProvider>
    </QueryClientProvider>
  );
}

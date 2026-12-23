import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastFilterProvider } from '@/modules/podcasts/ui/context/PodcastFilterProvider';
import { PodcastRepositoryProvider } from '@/modules/podcasts/ui/context/PodcastRepositoryProvider';

interface AppProvidersProps {
  readonly queryClient: QueryClient;
  readonly repository: PodcastRepository;
  readonly children: ReactNode;
}

/** Everything the views read through context: query cache, podcast repository and list filter. */
export function AppProviders({ queryClient, repository, children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <PodcastRepositoryProvider repository={repository}>
        <PodcastFilterProvider>{children}</PodcastFilterProvider>
      </PodcastRepositoryProvider>
    </QueryClientProvider>
  );
}

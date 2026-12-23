import { QueryClient, useQueryClient } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { usePodcastFilterState } from '@/modules/podcasts/ui/context/usePodcastFilterState';
import { usePodcastRepository } from '@/modules/podcasts/ui/context/usePodcastRepository';
import { AppProviders } from './AppProviders';

function Probe({
  queryClient,
  repository,
}: {
  queryClient: QueryClient;
  repository: PodcastRepository;
}) {
  const sameClient = useQueryClient() === queryClient;
  const sameRepository = usePodcastRepository() === repository;
  const hasFilter = usePodcastFilterState().query === '';
  return <p>{sameClient && sameRepository && hasFilter ? 'wired' : 'not wired'}</p>;
}

describe('AppProviders', () => {
  it('gives its children the query client, the repository and the list filter', () => {
    const queryClient = new QueryClient();
    const repository: PodcastRepository = {
      getTopPodcasts: vi.fn(),
      getPodcastEpisodes: vi.fn(),
    };

    render(
      <AppProviders queryClient={queryClient} repository={repository}>
        <Probe queryClient={queryClient} repository={repository} />
      </AppProviders>,
    );

    expect(screen.getByText('wired')).toBeInTheDocument();
  });
});

import { QueryClient, useQueryClient } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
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
  return <p>{sameClient && sameRepository ? 'wired' : 'not wired'}</p>;
}

describe('AppProviders', () => {
  it('gives its children the query client and the repository', () => {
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

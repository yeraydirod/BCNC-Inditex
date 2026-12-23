import { QueryClient } from '@tanstack/react-query';
import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { buildPodcast } from '@tests/utils/podcastBuilders';
import { renderApp } from '@tests/utils/renderApp';

function setup(getTopPodcasts: PodcastRepository['getTopPodcasts']) {
  const repository: PodcastRepository = { getTopPodcasts, getPodcastEpisodes: vi.fn() };
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: false } },
  });
  return { queryClient, repository };
}

describe('createRoutes', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads the list before rendering it, with the header around it', async () => {
    const dependencies = setup(() => Promise.resolve([buildPodcast({ title: 'Loaded Podcast' })]));

    renderApp({ dependencies });

    expect(await screen.findByText('Loaded Podcast')).toBeInTheDocument();
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Podcaster' }),
    ).toBeVisible();
  });

  it('shows the error page inside the layout when the list cannot be loaded', async () => {
    const dependencies = setup(() => Promise.reject(new Error('boom')));

    renderApp({ dependencies });

    expect(await screen.findByRole('heading', { level: 1, name: 'Oops' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeVisible();
    expect(screen.getByRole('link', { name: 'GO HOME' })).toBeVisible();
  });
});

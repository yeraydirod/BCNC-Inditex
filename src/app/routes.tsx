import type { QueryClient } from '@tanstack/react-query';
import type { RouteObject } from 'react-router';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { createEpisodeDetailLoader } from '@/modules/podcasts/ui/loaders/createEpisodeDetailLoader';
import { createPodcastDetailLoader } from '@/modules/podcasts/ui/loaders/createPodcastDetailLoader';
import { createPodcastListLoader } from '@/modules/podcasts/ui/loaders/createPodcastListLoader';
import { EpisodeDetailPage } from '@/modules/podcasts/ui/pages/EpisodeDetailPage';
import { PodcastDetailPage } from '@/modules/podcasts/ui/pages/PodcastDetailPage';
import { PodcastListPage } from '@/modules/podcasts/ui/pages/PodcastListPage';
import { NotFoundPage } from '@/shared/ui/NotFoundPage';
import { AppLayout } from './AppLayout';
import { AppLayoutFallback } from './AppLayoutFallback';
import { RouteErrorBoundary } from './RouteErrorBoundary';

export interface RoutesDependencies {
  readonly queryClient: QueryClient;
  readonly repository: PodcastRepository;
}

/**
 * The application's route table, as data, so tests can mount the very same routes. Loaders need
 * the query client and the repository, hence the function.
 *
 * The pathless route that holds the pages carries the `errorElement`, so a failing loader renders
 * "Not found" (a 404) or the error page inside the layout and the header stays on screen.
 */
export function createRoutes({ queryClient, repository }: RoutesDependencies): RouteObject[] {
  return [
    {
      element: <AppLayout />,
      HydrateFallback: AppLayoutFallback,
      children: [
        {
          errorElement: <RouteErrorBoundary />,
          children: [
            {
              path: '/',
              loader: createPodcastListLoader(queryClient, repository),
              element: <PodcastListPage />,
            },
            {
              path: '/podcast/:podcastId',
              loader: createPodcastDetailLoader(queryClient, repository),
              element: <PodcastDetailPage />,
            },
            {
              path: '/podcast/:podcastId/episode/:episodeId',
              loader: createEpisodeDetailLoader(queryClient, repository),
              element: <EpisodeDetailPage />,
            },
            { path: '*', element: <NotFoundPage /> },
          ],
        },
      ],
    },
  ];
}

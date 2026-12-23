import type { QueryClient } from '@tanstack/react-query';
import type { RouteObject } from 'react-router';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { createPodcastListLoader } from '@/modules/podcasts/ui/loaders/createPodcastListLoader';
import { EpisodeDetailPage } from '@/modules/podcasts/ui/pages/EpisodeDetailPage';
import { PodcastDetailPage } from '@/modules/podcasts/ui/pages/PodcastDetailPage';
import { PodcastListPage } from '@/modules/podcasts/ui/pages/PodcastListPage';
import { ErrorPage } from '@/shared/ui/ErrorPage';
import { NotFoundPage } from '@/shared/ui/NotFoundPage';
import { AppLayout } from './AppLayout';
import { AppLayoutFallback } from './AppLayoutFallback';

export interface RoutesDependencies {
  readonly queryClient: QueryClient;
  readonly repository: PodcastRepository;
}

/**
 * The application's route table, as data, so tests can mount the very same routes. Loaders need
 * the query client and the repository, hence the function.
 *
 * The pathless route that holds the pages carries the `errorElement`, so a failing loader renders
 * the error page inside the layout and the header stays on screen.
 */
export function createRoutes({ queryClient, repository }: RoutesDependencies): RouteObject[] {
  return [
    {
      element: <AppLayout />,
      HydrateFallback: AppLayoutFallback,
      children: [
        {
          errorElement: <ErrorPage />,
          children: [
            {
              path: '/',
              loader: createPodcastListLoader(queryClient, repository),
              element: <PodcastListPage />,
            },
            { path: '/podcast/:podcastId', element: <PodcastDetailPage /> },
            { path: '/podcast/:podcastId/episode/:episodeId', element: <EpisodeDetailPage /> },
            { path: '*', element: <NotFoundPage /> },
          ],
        },
      ],
    },
  ];
}

import type { RouteObject } from 'react-router';
import { EpisodeDetailPage } from '@/modules/podcasts/ui/pages/EpisodeDetailPage';
import { PodcastDetailPage } from '@/modules/podcasts/ui/pages/PodcastDetailPage';
import { PodcastListPage } from '@/modules/podcasts/ui/pages/PodcastListPage';
import { NotFoundPage } from '@/shared/ui/NotFoundPage';
import { AppLayout } from './AppLayout';

/** The application's route table, as data, so tests can mount the very same routes. */
export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <PodcastListPage /> },
      { path: '/podcast/:podcastId', element: <PodcastDetailPage /> },
      { path: '/podcast/:podcastId/episode/:episodeId', element: <EpisodeDetailPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

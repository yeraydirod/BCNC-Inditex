import { useParams } from 'react-router';
import { EpisodeDetails } from '@/modules/podcasts/ui/components/EpisodeDetails';
import { PodcastSidebar } from '@/modules/podcasts/ui/components/PodcastSidebar';
import { SidebarLayout } from '@/modules/podcasts/ui/components/SidebarLayout';
import { useEpisode } from '@/modules/podcasts/ui/hooks/useEpisode';

/** The episode view. It only assembles the linked podcast sidebar and the episode card. */
export function EpisodeDetailPage() {
  const { podcastId = '', episodeId = '' } = useParams<'podcastId' | 'episodeId'>();
  const { podcast, episode } = useEpisode(podcastId, episodeId);

  return (
    <SidebarLayout sidebar={<PodcastSidebar podcast={podcast} linkTo={`/podcast/${podcast.id}`} />}>
      <EpisodeDetails episode={episode} />
    </SidebarLayout>
  );
}

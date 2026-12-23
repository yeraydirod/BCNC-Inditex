import { useRef } from 'react';
import { useParams } from 'react-router';
import { EpisodeCount } from '@/modules/podcasts/ui/components/EpisodeCount';
import { EpisodeTable } from '@/modules/podcasts/ui/components/EpisodeTable';
import { Pagination } from '@/modules/podcasts/ui/components/Pagination';
import { SidebarLayout } from '@/modules/podcasts/ui/components/SidebarLayout';
import { PodcastSidebar } from '@/modules/podcasts/ui/components/PodcastSidebar';
import { usePagination } from '@/modules/podcasts/ui/hooks/usePagination';
import { usePodcastDetail } from '@/modules/podcasts/ui/hooks/usePodcastDetail';
import { useScrollIntoViewOnChange } from '@/modules/podcasts/ui/hooks/useScrollIntoViewOnChange';
import styles from './PodcastDetailPage.module.css';

/** The podcast detail view. It only assembles the sidebar, the counter and the paginated table. */
export function PodcastDetailPage() {
  const { podcastId = '' } = useParams<'podcastId'>();
  const podcast = usePodcastDetail(podcastId);
  const { page, pageCount, pageItems, hrefFor } = usePagination(podcast.episodes);
  const mainRef = useRef<HTMLDivElement>(null);
  useScrollIntoViewOnChange(mainRef, page);

  return (
    <SidebarLayout sidebar={<PodcastSidebar podcast={podcast} />}>
      <div className={styles.main} ref={mainRef}>
        <h1 className={styles.heading}>{podcast.title}</h1>
        <EpisodeCount count={podcast.episodeCount} />
        <EpisodeTable podcastId={podcast.id} episodes={pageItems} />
        {podcast.episodes.length < podcast.episodeCount && (
          <p className={styles.note}>Showing the {podcast.episodes.length} most recent episodes</p>
        )}
        <Pagination page={page} pageCount={pageCount} hrefFor={hrefFor} />
      </div>
    </SidebarLayout>
  );
}

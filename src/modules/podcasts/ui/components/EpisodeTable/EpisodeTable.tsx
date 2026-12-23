import type { Episode } from '@/modules/podcasts/domain/podcast';
import { EpisodeRow } from '@/modules/podcasts/ui/components/EpisodeRow';
import styles from './EpisodeTable.module.css';

interface EpisodeTableProps {
  readonly podcastId: string;
  readonly episodes: readonly Episode[];
}

export function EpisodeTable({ podcastId, episodes }: EpisodeTableProps) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table} aria-label="Episodes">
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col" className={styles.number}>
              Date
            </th>
            <th scope="col" className={styles.number}>
              Duration
            </th>
          </tr>
        </thead>
        <tbody>
          {episodes.map((episode) => (
            <EpisodeRow key={episode.id} podcastId={podcastId} episode={episode} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

import { Link } from 'react-router';
import type { Episode } from '@/modules/podcasts/domain/podcast';
import { formatDate } from '@/modules/podcasts/ui/format/formatDate';
import { formatDuration } from '@/modules/podcasts/ui/format/formatDuration';
import styles from './EpisodeRow.module.css';

interface EpisodeRowProps {
  readonly podcastId: string;
  readonly episode: Episode;
}

export function EpisodeRow({ podcastId, episode }: EpisodeRowProps) {
  return (
    <tr>
      <td>
        <Link to={`/podcast/${podcastId}/episode/${episode.id}`}>{episode.title}</Link>
      </td>
      <td className={styles.number}>{formatDate(episode.publishedAt)}</td>
      <td className={styles.number}>{formatDuration(episode.durationMs)}</td>
    </tr>
  );
}

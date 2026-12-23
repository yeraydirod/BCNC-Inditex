import type { Podcast } from '@/modules/podcasts/domain/podcast';
import { PodcastCard } from '@/modules/podcasts/ui/components/PodcastCard';
import styles from './PodcastGrid.module.css';

interface PodcastGridProps {
  readonly podcasts: readonly Podcast[];
}

/** Lays the cards out in as many columns as fit, each at least `--card-min-width` wide. */
export function PodcastGrid({ podcasts }: PodcastGridProps) {
  return (
    <ul className={styles.grid}>
      {podcasts.map((podcast) => (
        <li key={podcast.id}>
          <PodcastCard podcast={podcast} />
        </li>
      ))}
    </ul>
  );
}

import { Link } from 'react-router';
import type { Podcast } from '@/modules/podcasts/domain/podcast';
import styles from './PodcastCard.module.css';

/** Pixel size of the cover; keep in step with `--cover-size` (6rem) in the tokens. */
const COVER_SIZE = 96;

interface PodcastCardProps {
  readonly podcast: Podcast;
}

/** A podcast in the list: the whole card links to its detail. */
export function PodcastCard({ podcast }: PodcastCardProps) {
  return (
    <Link to={`/podcast/${podcast.id}`} className={styles.card}>
      {/* The title is right below, so the cover is decorative. */}
      <img
        className={styles.cover}
        src={podcast.imageUrl}
        alt=""
        width={COVER_SIZE}
        height={COVER_SIZE}
        loading="lazy"
      />
      <h2 className={styles.title}>{podcast.title}</h2>
      <p className={styles.author}>Author: {podcast.author}</p>
    </Link>
  );
}

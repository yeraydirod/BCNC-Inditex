import { Link } from 'react-router';
import type { PodcastDetail } from '@/modules/podcasts/domain/podcast';
import styles from './PodcastSidebar.module.css';

interface PodcastSidebarProps {
  readonly podcast: Pick<PodcastDetail, 'title' | 'author' | 'description' | 'largeImageUrl'>;
  /** When given, the cover, the title and the author link to it (the episode view needs that). */
  readonly linkTo?: string;
}

/** The podcast card shown beside the detail views. */
export function PodcastSidebar({ podcast, linkTo }: PodcastSidebarProps) {
  const heading = (
    <>
      {/* The title is right below, so the cover is decorative. */}
      <img className={styles.cover} src={podcast.largeImageUrl} alt="" width={600} height={600} />
      <div className={styles.names}>
        <p className={styles.title}>{podcast.title}</p>
        <p className={styles.author}>by {podcast.author}</p>
      </div>
    </>
  );

  return (
    <aside className={styles.sidebar}>
      {linkTo === undefined ? (
        heading
      ) : (
        <Link to={linkTo} className={styles.link}>
          {heading}
        </Link>
      )}
      <div className={styles.about}>
        <p className={styles.label}>Description:</p>
        <p className={styles.description}>{podcast.description}</p>
      </div>
    </aside>
  );
}

import type { Episode } from '@/modules/podcasts/domain/podcast';
import { AudioPlayer } from '@/shared/ui/AudioPlayer';
import { SafeHtml } from '@/shared/ui/SafeHtml';
import styles from './EpisodeDetails.module.css';

interface EpisodeDetailsProps {
  readonly episode: Episode;
}

/** The episode card: title, description (HTML, sanitized) and the audio player. */
export function EpisodeDetails({ episode }: EpisodeDetailsProps) {
  return (
    <article className={styles.card}>
      <h1 className={styles.title}>{episode.title}</h1>
      <SafeHtml className={styles.description} html={episode.description} />
      <div className={styles.player}>
        {episode.audioUrl === null ? (
          <p className={styles.noAudio}>No audio available for this episode</p>
        ) : (
          <AudioPlayer src={episode.audioUrl} label={episode.title} />
        )}
      </div>
    </article>
  );
}

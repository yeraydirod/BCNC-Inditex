import styles from './AudioPlayer.module.css';

interface AudioPlayerProps {
  readonly src: string;
  /** Accessible name of the player, normally the episode title. */
  readonly label: string;
}

/** The browser's own audio player; the file is not downloaded until the user presses play. */
export function AudioPlayer({ src, label }: AudioPlayerProps) {
  return (
    // iTunes provides no captions or transcripts for episodes, so there is no track to attach.
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <audio className={styles.player} controls preload="none" src={src} aria-label={label} />
  );
}

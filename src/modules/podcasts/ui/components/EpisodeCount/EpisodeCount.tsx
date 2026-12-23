import styles from './EpisodeCount.module.css';

interface EpisodeCountProps {
  readonly count: number;
}

export function EpisodeCount({ count }: EpisodeCountProps) {
  return <h2 className={styles.count}>Episodes: {count}</h2>;
}

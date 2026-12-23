import styles from './ResultsBadge.module.css';

interface ResultsBadgeProps {
  readonly count: number;
}

/** A pill with the number of results; screen readers hear it announced as it changes. */
export function ResultsBadge({ count }: ResultsBadgeProps) {
  return (
    <span className={styles.badge} aria-live="polite" aria-atomic="true">
      {count}
      <span className={styles.hidden}> results</span>
    </span>
  );
}

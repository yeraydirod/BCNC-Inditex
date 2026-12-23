import styles from './EmptyState.module.css';

interface EmptyStateProps {
  message: string;
}

/** A short message shown in place of content that has nothing to display. */
export function EmptyState({ message }: EmptyStateProps) {
  return <p className={styles.message}>{message}</p>;
}

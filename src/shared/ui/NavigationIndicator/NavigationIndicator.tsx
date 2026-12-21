import styles from './NavigationIndicator.module.css';

export interface NavigationIndicatorProps {
  /** Whether a navigation is in progress. */
  readonly isActive: boolean;
  /** Text read by assistive technology while active. */
  readonly label?: string;
}

export function NavigationIndicator({ isActive, label = 'Loading' }: NavigationIndicatorProps) {
  return (
    // The live region is always rendered: screen readers only announce changes to
    // a region that already exists in the page.
    <div role="status" className={styles.indicator}>
      {isActive ? (
        <>
          <span className={styles.dot} aria-hidden="true" />
          <span className={styles.visuallyHidden}>{label}</span>
        </>
      ) : null}
    </div>
  );
}

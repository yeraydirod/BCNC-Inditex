import { Link } from 'react-router';
import styles from './ErrorPage.module.css';

/** Shown when a route fails to load; the cause is logged elsewhere, not shown to the user. */
export function ErrorPage() {
  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Oops</h1>
      <p className={styles.message}>
        The music stopped unexpectedly. Please try again in a moment.
      </p>
      <Link to="/" className={styles.action}>
        GO HOME
      </Link>
    </section>
  );
}

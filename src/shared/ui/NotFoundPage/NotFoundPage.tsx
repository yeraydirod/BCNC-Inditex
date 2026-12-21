import { Link } from 'react-router';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <section className={styles.page}>
      <h1 className={styles.code}>404</h1>
      <p className={styles.message}>This episode wandered off the playlist.</p>
      <Link to="/" className={styles.action}>
        GO HOME
      </Link>
    </section>
  );
}

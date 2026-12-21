import type { ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './Header.module.css';

export interface HeaderProps {
  /** Application title. It links to the home page. */
  readonly title: string;
  /** Content aligned to the right (for example, the navigation indicator). */
  readonly children?: ReactNode;
}

export function Header({ title, children }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.title}>
          {title}
        </Link>
        <div className={styles.end}>{children}</div>
      </div>
    </header>
  );
}

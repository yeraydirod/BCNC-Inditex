import type { ReactNode } from 'react';
import styles from './SidebarLayout.module.css';

interface SidebarLayoutProps {
  readonly sidebar: ReactNode;
  readonly children: ReactNode;
}

/** Two columns, sidebar and content, that stack on narrow screens. It only lays things out. */
export function SidebarLayout({ sidebar, children }: SidebarLayoutProps) {
  return (
    <div className={styles.layout}>
      {sidebar}
      {children}
    </div>
  );
}

import { Header } from '@/shared/ui/Header';
import { NavigationIndicator } from '@/shared/ui/NavigationIndicator';
import styles from '../AppLayout/AppLayout.module.css';

/**
 * What the router shows on the first load while the loader of the first route is pending: the
 * header with the indicator on. There is no navigation yet, so the router itself reports idle.
 */
export function AppLayoutFallback() {
  return (
    <>
      <Header title="Podcaster">
        <NavigationIndicator isActive />
      </Header>
      <main className={styles.main} />
    </>
  );
}

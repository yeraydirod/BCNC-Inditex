import { Outlet } from 'react-router';
import { Header } from '@/shared/ui/Header';
import { useIsNavigating } from '@/shared/ui/hooks/useIsNavigating';
import { NavigationIndicator } from '@/shared/ui/NavigationIndicator';
import styles from './AppLayout.module.css';

/** Page chrome shared by every view: the header with the navigation indicator, and the route content. */
export function AppLayout() {
  const isNavigating = useIsNavigating();

  return (
    <>
      <Header title="Podcaster">
        <NavigationIndicator isActive={isNavigating} />
      </Header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}

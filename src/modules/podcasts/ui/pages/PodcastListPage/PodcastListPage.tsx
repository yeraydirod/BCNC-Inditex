import { usePodcastFilter } from '@/modules/podcasts/ui/hooks/usePodcastFilter';
import { usePodcasts } from '@/modules/podcasts/ui/hooks/usePodcasts';
import { useResetFilterOnArrival } from '@/modules/podcasts/ui/hooks/useResetFilterOnArrival';
import { FilterInput } from '@/modules/podcasts/ui/components/FilterInput';
import { PodcastGrid } from '@/modules/podcasts/ui/components/PodcastGrid';
import { ResultsBadge } from '@/modules/podcasts/ui/components/ResultsBadge';
import { EmptyState } from '@/shared/ui/EmptyState';
import styles from './PodcastListPage.module.css';

/** The main view. It only assembles the filter, the counter and the grid. */
export function PodcastListPage() {
  useResetFilterOnArrival();
  const podcasts = usePodcasts();
  const { query, setQuery, filtered } = usePodcastFilter(podcasts);

  return (
    <section>
      <h1 className={styles.heading}>Podcasts</h1>
      <div className={styles.toolbar}>
        <ResultsBadge count={filtered.length} />
        <FilterInput value={query} onChange={setQuery} />
      </div>
      {filtered.length > 0 ? (
        <PodcastGrid podcasts={filtered} />
      ) : (
        <EmptyState message={podcasts.length === 0 ? 'No data' : 'No podcasts match your search'} />
      )}
    </section>
  );
}

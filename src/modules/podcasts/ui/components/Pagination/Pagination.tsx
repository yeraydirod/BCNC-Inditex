import { Link } from 'react-router';
import { getPageItems } from '@/modules/podcasts/ui/pagination/getPageItems';
import styles from './Pagination.module.css';

interface PaginationProps {
  readonly page: number;
  readonly pageCount: number;
  /** The link to a page. */
  readonly hrefFor: (page: number) => string;
}

/** Links to the previous, next and numbered pages. Nothing is drawn when there is one page. */
export function Pagination({ page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <nav aria-label="Pagination">
      <ul className={styles.list}>
        <li>
          {page > 1 ? (
            <Link to={hrefFor(page - 1)} className={styles.item} aria-label="Previous page">
              ‹
            </Link>
          ) : (
            <span
              role="link"
              aria-disabled="true"
              aria-label="Previous page"
              className={styles.disabledItem}
            >
              ‹
            </span>
          )}
        </li>
        {getPageItems(page, pageCount).map((item, index) => (
          // Ellipses repeat, so the position is part of the key.
          <li key={`${String(item)}-${String(index)}`}>
            {item === 'ellipsis' ? (
              <span className={styles.gap}>…</span>
            ) : item === page ? (
              <span className={styles.currentItem} aria-current="page">
                {item}
              </span>
            ) : (
              <Link to={hrefFor(item)} className={styles.item} aria-label={`Page ${String(item)}`}>
                {item}
              </Link>
            )}
          </li>
        ))}
        <li>
          {page < pageCount ? (
            <Link to={hrefFor(page + 1)} className={styles.item} aria-label="Next page">
              ›
            </Link>
          ) : (
            <span
              role="link"
              aria-disabled="true"
              aria-label="Next page"
              className={styles.disabledItem}
            >
              ›
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}

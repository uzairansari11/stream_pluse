import React, { memo, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './Pagination.module.css';

export const Pagination = memo(function Pagination({ pagination, onPageChange, onLimitChange }) {
  const { page, limit, total_records, total_pages, has_next, has_prev } = pagination;

  const startRecord = total_records === 0 ? 0 : (page - 1) * limit + 1;
  const endRecord = Math.min(page * limit, total_records);

  const pageNumbers = useMemo(() => {
    const pages = [];
    for (let i = 1; i <= total_pages; i++) {
      if (
        i === 1 ||
        i === total_pages ||
        (i >= page - 1 && i <= page + 1)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages;
  }, [page, total_pages]);

  return (
    <div className={styles.paginationContainer}>
      {/* Left: Records Info & Limit Selector */}
      <div className={styles.infoArea}>
        <span className={styles.recordsText}>
          Showing <strong>{startRecord}-{endRecord}</strong> of <strong>{total_records}</strong> videos
        </span>

        <div className={styles.limitSelector}>
          <label className={styles.limitLabel}>Per page:</label>
          <select 
            className={styles.limitSelect}
            value={limit}
            onChange={(e) => onLimitChange(parseInt(e.target.value, 10))}
            aria-label="Records per page"
          >
            <option value={5}>5</option>
            <option value={6}>6</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      {/* Right: Previous / Page Numbers / Next Button Group */}
      <div className={styles.buttonGroup}>
        <button
          className={styles.navButton}
          onClick={() => onPageChange(page - 1)}
          disabled={!has_prev}
          title="Previous page"
          aria-label="Previous page"
        >
          <ChevronLeft size={13} />
          <span>Previous</span>
        </button>

        <div className={styles.pageNumbers}>
          {pageNumbers.map((pageNum, idx) => (
            <React.Fragment key={idx}>
              {pageNum === '...' ? (
                <span className={styles.ellipsis}>...</span>
              ) : (
                <button
                  className={`${styles.pageBtn} ${page === pageNum ? styles.pageBtnActive : ''}`}
                  onClick={() => onPageChange(pageNum)}
                >
                  {pageNum}
                </button>
              )}
            </React.Fragment>
          ))}
        </div>

        <button
          className={styles.navButton}
          onClick={() => onPageChange(page + 1)}
          disabled={!has_next}
          title="Next page"
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
});

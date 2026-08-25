import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './Pagination.module.css';

export const Pagination = ({ pagination, onPageChange, onLimitChange }) => {
  const { page, limit, total_records, total_pages, has_next, has_prev } = pagination;

  const startRecord = total_records === 0 ? 0 : (page - 1) * limit + 1;
  const endRecord = Math.min(page * limit, total_records);

  const getPageNumbers = () => {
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
  };

  return (
    <div className={styles.paginationContainer}>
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
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      <div className={styles.buttonGroup}>
        <button
          className={styles.navButton}
          onClick={() => onPageChange(page - 1)}
          disabled={!has_prev}
          aria-label="Previous Page"
        >
          <ChevronLeft size={16} />
          <span>Prev</span>
        </button>

        <div className={styles.pageNumbers}>
          {getPageNumbers().map((p, index) => {
            if (p === '...') {
              return <span key={`ellipsis-${index}`} className={styles.ellipsis}>...</span>;
            }
            return (
              <button
                key={p}
                className={`${styles.pageBtn} ${p === page ? styles.activePageBtn : ''}`}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            );
          })}
        </div>

        <button
          className={styles.navButton}
          onClick={() => onPageChange(page + 1)}
          disabled={!has_next}
          aria-label="Next Page"
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  Play, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Eye, 
  MousePointerClick, 
  ShoppingBag, 
  Percent, 
  Search,
  Video,
  AlertCircle,
  RefreshCw,
  SearchX,
  X,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  Tag
} from 'lucide-react';
import { formatNumber, formatCurrency, formatPercentage } from '../../utils/formatters';
import styles from './VideoTable.module.css';

export const VideoTable = ({ 
  videos = [], 
  loading = false, 
  isFetching = false,
  error = null,
  onRetry,
  sortBy = 'views', 
  order = 'desc', 
  onSort, 
  search = '', 
  onSearchChange,
  tier = 'all',
  onTierChange,
  minViews = 0,
  onMinViewsChange,
  hasActiveFilters = false,
  onResetFilters,
  onSelectVideo,
  onQuickRowSimulate
}) => {
  const [imageErrors, setImageErrors] = useState({});

  const handleImageError = (id) => {
    setImageErrors(prev => ({ ...prev, [id]: true }));
  };

  const renderSortIcon = (field) => {
    if (sortBy !== field) {
      return <ArrowUpDown size={11} className={styles.sortMuted} />;
    }
    return order === 'asc' 
      ? <ArrowUp size={11} className={styles.sortActive} /> 
      : <ArrowDown size={11} className={styles.sortActive} />;
  };

  const tiers = [
    { id: 'all', label: 'All Videos' },
    { id: 'top', label: 'Top Tier (≥10% CR)' },
    { id: 'moderate', label: 'Moderate (5-10%)' },
    { id: 'low', label: 'Low (<5%)' }
  ];

  const viewOptions = [
    { value: 0, label: 'All View Counts' },
    { value: 100, label: '100+ Views' },
    { value: 300, label: '300+ Views' },
    { value: 500, label: '500+ Views' }
  ];

  return (
    <div className={styles.tableContainer}>
      {/* Top indeterminate progress line when background fetching */}
      {isFetching && <div className={styles.fetchingProgressLine}></div>}

      {/* Header bar */}
      <div className={styles.tableHeaderBar}>
        <div className={styles.tableTitleGroup}>
          <div className={styles.titleWithBadge}>
            <h3 className={styles.tableTitle}>Shoppable Video Performance</h3>
            <span className={styles.countBadge}>{videos.length} Active Records</span>
          </div>
          <p className={styles.tableSubtitle}>Real-time aggregated engagement and conversion analytics</p>
        </div>

        <div className={styles.headerControls}>
          {/* Search bar */}
          <div className={styles.searchWrapper}>
            <Search size={13} className={styles.searchIcon} />
            <input 
              type="text"
              className={styles.searchInput}
              placeholder="Search videos or products..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {search && (
              <button 
                className={styles.clearSearchBtn}
                onClick={() => onSearchChange('')}
                aria-label="Clear search input"
              >
                <X size={11} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className={styles.filterToolbar}>
        <div className={styles.tierPillsGroup}>
          <span className={styles.filterLabel}>Conversion Tier:</span>
          {tiers.map((t) => (
            <button
              key={t.id}
              className={`${styles.tierPill} ${tier === t.id ? styles.tierPillActive : ''}`}
              onClick={() => onTierChange(t.id)}
            >
              {t.id === 'top' && <Sparkles size={11} className={styles.sparkleIcon} />}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className={styles.filterSecondaryGroup}>
          {/* Min Views Filter */}
          <div className={styles.selectWrapper}>
            <SlidersHorizontal size={12} className={styles.selectIcon} />
            <select
              className={styles.filterSelect}
              value={minViews}
              onChange={(e) => onMinViewsChange(Number(e.target.value))}
            >
              {viewOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Reset All Filters Button */}
          {hasActiveFilters && (
            <button 
              className={styles.resetFiltersBtn}
              onClick={onResetFilters}
              title="Reset all active search and filter parameters"
            >
              <RotateCcw size={11} />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Filter Chips Bar */}
      {hasActiveFilters && (
        <div className={styles.activeChipsBar}>
          <span className={styles.chipsLabel}>Active filters:</span>
          {search && (
            <span className={styles.filterChip}>
              Search: "{search}"
              <button onClick={() => onSearchChange('')}><X size={10} /></button>
            </span>
          )}
          {tier !== 'all' && (
            <span className={styles.filterChip}>
              Tier: {tiers.find(t => t.id === tier)?.label}
              <button onClick={() => onTierChange('all')}><X size={10} /></button>
            </span>
          )}
          {minViews > 0 && (
            <span className={styles.filterChip}>
              Min Views: {minViews}+
              <button onClick={() => onMinViewsChange(0)}><X size={10} /></button>
            </span>
          )}
          {(sortBy !== 'views' || order !== 'desc') && (
            <span className={styles.filterChip}>
              Sorted by: {sortBy} ({order})
              <button onClick={() => onSort('views')}><X size={10} /></button>
            </span>
          )}
        </div>
      )}

      {/* Error state handling */}
      {error ? (
        <div className={styles.errorContainer}>
          <div className={styles.errorIconWrapper}>
            <AlertCircle size={24} className={styles.errorIcon} />
          </div>
          <div className={styles.errorTextGroup}>
            <h4 className={styles.errorTitle}>Failed to Load Video Analytics</h4>
            <p className={styles.errorDescription}>{error}</p>
          </div>
          {onRetry && (
            <button className={styles.retryBtn} onClick={onRetry}>
              <RefreshCw size={13} />
              <span>Retry Connection</span>
            </button>
          )}
        </div>
      ) : (
        /* Table content */
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.thVideo} onClick={() => onSort('title')}>
                  <div className={styles.thContent}>
                    <Video size={12} className={styles.thIcon} />
                    <span>Video Creative</span>
                    {renderSortIcon('title')}
                  </div>
                </th>

                <th className={styles.thProduct} onClick={() => onSort('price')}>
                  <div className={styles.thContent}>
                    <Tag size={12} className={styles.thIcon} />
                    <span>Linked Product</span>
                    {renderSortIcon('price')}
                  </div>
                </th>

                <th className={styles.thMetric} onClick={() => onSort('views')}>
                  <div className={styles.thContentRight}>
                    <Eye size={12} className={styles.thIcon} />
                    <span>Views</span>
                    {renderSortIcon('views')}
                  </div>
                </th>

                <th className={styles.thMetric} onClick={() => onSort('clicks')}>
                  <div className={styles.thContentRight}>
                    <MousePointerClick size={12} className={styles.thIcon} />
                    <span>Clicks</span>
                    {renderSortIcon('clicks')}
                  </div>
                </th>

                <th className={styles.thMetric} onClick={() => onSort('add_to_carts')}>
                  <div className={styles.thContentRight}>
                    <ShoppingBag size={12} className={styles.thIcon} />
                    <span>Add to Carts</span>
                    {renderSortIcon('add_to_carts')}
                  </div>
                </th>

                <th className={styles.thMetric} onClick={() => onSort('conversion_rate')}>
                  <div className={styles.thContentRight}>
                    <Percent size={12} className={styles.thIcon} />
                    <span>Conversion Rate</span>
                    {renderSortIcon('conversion_rate')}
                  </div>
                </th>

                <th className={styles.thActions}>
                  <span className={styles.thActionsText}>Actions</span>
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                // Initial Skeleton Rows
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className={styles.skeletonRow}>
                    <td colSpan={7}>
                      <div className={styles.skeletonBar}></div>
                    </td>
                  </tr>
                ))
              ) : videos.length === 0 ? (
                // Empty state handling
                <tr>
                  <td colSpan={7} className={styles.emptyStateTd}>
                    <div className={styles.emptyStateBox}>
                      <div className={styles.emptyIconCircle}>
                        <SearchX size={22} />
                      </div>
                      <h4 className={styles.emptyStateTitle}>
                        No matching videos found
                      </h4>
                      <p className={styles.emptyStateSubtitle}>
                        {hasActiveFilters 
                          ? 'Try broadening your active search filters or conversion tier.' 
                          : 'No video records are currently in the database.'}
                      </p>
                      {hasActiveFilters && (
                        <button 
                          className={styles.emptyClearBtn}
                          onClick={onResetFilters}
                        >
                          Clear All Filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                videos.map((v) => {
                  const calculatedCR = v.views > 0 ? (v.add_to_carts / v.views) : 0;
                  const ctr = v.views > 0 ? (v.clicks / v.views) : 0;
                  const hasImgError = imageErrors[v.id];

                  return (
                    <tr key={v.id} className={styles.tableRow}>
                      {/* Video Column */}
                      <td className={styles.tdVideo}>
                        <div className={styles.videoMeta} onClick={() => onSelectVideo(v)}>
                          <div className={styles.thumbnailWrapper}>
                            {!hasImgError && v.thumbnail_url ? (
                              <img 
                                src={v.thumbnail_url} 
                                alt={v.title}
                                className={styles.thumbnailImg}
                                onError={() => handleImageError(v.id)}
                              />
                            ) : (
                              <div className={styles.thumbnailFallback}>
                                <Video size={16} />
                              </div>
                            )}
                            <div className={styles.playOverlay}>
                              <Play size={13} fill="#ffffff" color="#ffffff" />
                            </div>
                          </div>
                          <div className={styles.videoText}>
                            <span className={styles.videoTitle} title={v.title}>{v.title}</span>
                            <span className={styles.videoIdBadge}>ID: #{v.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Product Column */}
                      <td className={styles.tdProduct}>
                        <div className={styles.productMeta}>
                          <span className={styles.productName}>{v.product_name}</span>
                          <span className={styles.productPrice}>{formatCurrency(v.product_price)}</span>
                        </div>
                      </td>

                      {/* Views */}
                      <td className={styles.tdMetricRight}>
                        <span className={styles.metricVal}>{formatNumber(v.views)}</span>
                      </td>

                      {/* Clicks */}
                      <td className={styles.tdMetricRight}>
                        <div className={styles.metricGroupRight}>
                          <span className={styles.metricVal}>{formatNumber(v.clicks)}</span>
                          <span className={styles.subtextTag}>{formatPercentage(ctr)} CTR</span>
                        </div>
                      </td>

                      {/* Add to Carts */}
                      <td className={styles.tdMetricRight}>
                        <span className={styles.metricVal}>{formatNumber(v.add_to_carts)}</span>
                      </td>

                      {/* Conversion Rate Column */}
                      <td className={styles.tdMetricRight}>
                        <div className={styles.crContainer}>
                          <span className={styles.crNumber}>{formatPercentage(calculatedCR)}</span>
                          <div className={styles.crBarTrack}>
                            <div 
                              className={styles.crBarFill}
                              style={{ width: `${Math.min(100, calculatedCR * 350)}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      {/* Actions - Icon Only with Tooltips */}
                      <td className={styles.tdActions}>
                        <div className={styles.actionBtnGroup}>
                          <button
                            className={styles.btnActionIcon}
                            onClick={() => onSelectVideo(v)}
                            title="Watch Shoppable Video Preview"
                            aria-label="Preview video"
                          >
                            <Play size={13} fill="currentColor" />
                          </button>

                          <button
                            className={styles.btnActionCartIcon}
                            onClick={() => onQuickRowSimulate && onQuickRowSimulate(v.id, 'add_to_cart')}
                            title={`Simulate +1 Add to Cart conversion on "${v.title}"`}
                            aria-label="Simulate add to cart"
                          >
                            <ShoppingBag size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

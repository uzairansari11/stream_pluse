import React, { memo, useMemo } from 'react';
import { 
  Eye, 
  MousePointerClick, 
  ShoppingBag, 
  TrendingUp 
} from 'lucide-react';
import { formatNumber, formatCurrency, formatPercentage } from '../../utils/formatters';
import styles from './MetricCards.module.css';

export const MetricCards = memo(function MetricCards({ summary, loading }) {
  const cards = useMemo(() => {
    if (!summary) return [];
    return [
      {
        id: 'views',
        title: 'Total Video Views',
        value: formatNumber(summary.total_views),
        subtext: 'Catalog impressions',
        icon: Eye,
        trend: '+14.2% vs baseline'
      },
      {
        id: 'clicks',
        title: 'Product Interactions',
        value: formatNumber(summary.total_clicks),
        subtext: `${formatPercentage(summary.overall_ctr)} Click-Through Rate`,
        icon: MousePointerClick,
        trend: '+8.6% engagement'
      },
      {
        id: 'conversions',
        title: 'Add to Cart Actions',
        value: formatNumber(summary.total_conversions),
        subtext: `${formatPercentage(summary.overall_conversion_rate)} Global CR`,
        icon: ShoppingBag,
        trend: '+22.4% direct intent',
        highlight: true
      },
      {
        id: 'cart_value',
        title: 'Cart Influence Value',
        value: formatCurrency(summary.total_cart_value),
        subtext: `From ${summary.total_videos} active shoppable videos`,
        icon: TrendingUp,
        trend: 'Gross merchandise pipeline'
      }
    ];
  }, [summary]);

  if (loading || !summary) {
    return (
      <div className={styles.grid}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={styles.skeletonCard}>
            <div className={styles.skeletonHeader}>
              <div className={styles.skeletonIcon}></div>
              <div className={styles.skeletonTag}></div>
            </div>
            <div className={styles.skeletonValue}></div>
            <div className={styles.skeletonSubtext}></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <div key={card.id} className={`${styles.card} ${card.highlight ? styles.cardHighlight : ''}`}>
            <div className={styles.cardHeader}>
              <div className={styles.iconContainer}>
                <IconComponent size={15} className={styles.icon} />
              </div>
              <span className={styles.cardTitle}>{card.title}</span>
            </div>

            <div className={styles.cardBody}>
              <div className={styles.valueRow}>
                <h3 className={styles.value}>{card.value}</h3>
              </div>
              <div className={styles.cardFooter}>
                <span className={styles.subtext}>{card.subtext}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

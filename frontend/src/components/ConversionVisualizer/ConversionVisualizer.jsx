import React, { useState, useMemo, memo } from 'react';
import { 
  TrendingUp, 
  Eye, 
  MousePointerClick, 
  ShoppingBag, 
  BarChart3, 
  Sparkles, 
  ArrowRight,
  Zap
} from 'lucide-react';
import { formatNumber, formatCurrency, formatPercentage } from '../../utils/formatters';
import styles from './ConversionVisualizer.module.css';

export const ConversionVisualizer = memo(function ConversionVisualizer({ 
  videos = [], 
  summary = {}, 
  loading = false 
}) {
  const [metricMode, setMetricMode] = useState('conversion_rate'); // 'conversion_rate' | 'views'

  // Memoize funnel calculation metrics
  const funnelMetrics = useMemo(() => {
    const totalViews = Number(summary?.total_views || 0);
    const totalClicks = Number(summary?.total_clicks || 0);
    const totalConversions = Number(summary?.total_conversions || 0);
    const totalValue = Number(summary?.total_cart_value || 0);

    const ctr = totalViews > 0 ? (totalClicks / totalViews) : 0;
    const cr = totalViews > 0 ? (totalConversions / totalViews) : 0;
    const clickToCart = totalClicks > 0 ? (totalConversions / totalClicks) : 0;

    return {
      totalViews,
      totalClicks,
      totalConversions,
      totalValue,
      ctr,
      cr,
      clickToCart
    };
  }, [summary]);

  // Memoize top video leaderboard rankings
  const rankedVideos = useMemo(() => {
    if (!videos || videos.length === 0) return [];
    return [...videos]
      .sort((a, b) => {
        if (metricMode === 'conversion_rate') {
          const crA = a.views > 0 ? a.add_to_carts / a.views : 0;
          const crB = b.views > 0 ? b.add_to_carts / b.views : 0;
          return crB - crA;
        }
        return b.views - a.views;
      })
      .slice(0, 5);
  }, [videos, metricMode]);

  const maxVal = useMemo(() => {
    if (rankedVideos.length === 0) return 1;
    return metricMode === 'conversion_rate'
      ? Math.max(...rankedVideos.map(v => v.views > 0 ? v.add_to_carts / v.views : 0), 0.15)
      : Math.max(...rankedVideos.map(v => v.views), 100);
  }, [rankedVideos, metricMode]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.skeletonHeader}></div>
        <div className={styles.skeletonBody}></div>
      </div>
    );
  }

  const { totalViews, totalClicks, totalConversions, totalValue, ctr, cr, clickToCart } = funnelMetrics;

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        {/* Left Column: Shoppable Conversion Funnel */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <div className={styles.iconCircle}>
                <TrendingUp size={15} />
              </div>
              <div>
                <h3 className={styles.cardTitle}>Shoppable Conversion Funnel</h3>
                <p className={styles.cardSubtitle}>Full-funnel drop-off and conversion drop rates</p>
              </div>
            </div>
            <span className={styles.liveTag}>
              <span className={styles.liveDot}></span>
              Real-time
            </span>
          </div>

          <div className={styles.funnelList}>
            {/* Step 1: Views */}
            <div className={styles.funnelStep}>
              <div className={styles.stepInfo}>
                <div className={styles.stepLabelGroup}>
                  <span className={styles.stepNumber}>1</span>
                  <Eye size={13} className={styles.stepIcon} />
                  <span className={styles.stepName}>Video Impressions</span>
                </div>
                <div className={styles.stepValueGroup}>
                  <span className={styles.stepValue}>{formatNumber(totalViews)}</span>
                  <span className={styles.stepRate}>100% Baseline</span>
                </div>
              </div>
              <div className={styles.track}>
                <div className={styles.fillViews} style={{ width: '100%' }}></div>
              </div>
            </div>

            {/* Drop-off connector */}
            <div className={styles.funnelConnector}>
              <ArrowRight size={11} className={styles.connectorIcon} />
              <span>{formatPercentage(ctr)} Click-through rate</span>
            </div>

            {/* Step 2: Clicks */}
            <div className={styles.funnelStep}>
              <div className={styles.stepInfo}>
                <div className={styles.stepLabelGroup}>
                  <span className={styles.stepNumber}>2</span>
                  <MousePointerClick size={13} className={styles.stepIcon} />
                  <span className={styles.stepName}>Product Tag Clicks</span>
                </div>
                <div className={styles.stepValueGroup}>
                  <span className={styles.stepValue}>{formatNumber(totalClicks)}</span>
                  <span className={styles.stepRate}>{formatPercentage(ctr)}</span>
                </div>
              </div>
              <div className={styles.track}>
                <div 
                  className={styles.fillClicks} 
                  style={{ width: `${Math.max(Math.min(ctr * 100, 100), 6)}%` }}
                ></div>
              </div>
            </div>

            {/* Drop-off connector */}
            <div className={styles.funnelConnector}>
              <ArrowRight size={11} className={styles.connectorIcon} />
              <span>{formatPercentage(clickToCart)} Click-to-Cart velocity</span>
            </div>

            {/* Step 3: Conversions */}
            <div className={styles.funnelStep}>
              <div className={styles.stepInfo}>
                <div className={styles.stepLabelGroup}>
                  <span className={styles.stepNumber}>3</span>
                  <ShoppingBag size={13} className={styles.stepIcon} />
                  <span className={styles.stepName}>Add to Cart Actions</span>
                </div>
                <div className={styles.stepValueGroup}>
                  <span className={styles.stepValue}>{formatNumber(totalConversions)}</span>
                  <span className={styles.stepHighlight}>{formatPercentage(cr)} Overall CR</span>
                </div>
              </div>
              <div className={styles.track}>
                <div 
                  className={styles.fillConversions} 
                  style={{ width: `${Math.max(Math.min(cr * 100 * 3, 100), 4)}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className={styles.funnelFooter}>
            <div className={styles.footerStat}>
              <span className={styles.footerLabel}>Cart Influence Value</span>
              <span className={styles.footerValue}>{formatCurrency(totalValue)}</span>
            </div>
            <div className={styles.footerStat}>
              <span className={styles.footerLabel}>Conversion Efficiency</span>
              <span className={styles.footerValueHighlight}>
                <Zap size={12} />
                {totalViews > 0 ? (totalConversions / totalViews * 100).toFixed(1) : '0'}%
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Top Performing Shoppable Videos Benchmark */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <div className={styles.iconCircle}>
                <BarChart3 size={15} />
              </div>
              <div>
                <h3 className={styles.cardTitle}>Leaderboard Visualizer</h3>
                <p className={styles.cardSubtitle}>Top 5 performing shoppable video assets</p>
              </div>
            </div>

            {/* Metric Mode Toggle */}
            <div className={styles.toggleGroup}>
              <button 
                className={`${styles.toggleBtn} ${metricMode === 'conversion_rate' ? styles.toggleBtnActive : ''}`}
                onClick={() => setMetricMode('conversion_rate')}
              >
                Top CR
              </button>
              <button 
                className={`${styles.toggleBtn} ${metricMode === 'views' ? styles.toggleBtnActive : ''}`}
                onClick={() => setMetricMode('views')}
              >
                Most Views
              </button>
            </div>
          </div>

          {/* Bar Chart Visualization */}
          <div className={styles.chartContainer}>
            {rankedVideos.map((video, idx) => {
              const currentVal = metricMode === 'conversion_rate'
                ? (video.views > 0 ? video.add_to_carts / video.views : 0)
                : video.views;
              
              const barPercent = Math.min(Math.round((currentVal / maxVal) * 100), 100);
              const isTop = idx === 0;

              return (
                <div key={video.id} className={styles.chartRow}>
                  <div className={styles.chartMeta}>
                    <div className={styles.chartRankGroup}>
                      <span className={`${styles.rankBadge} ${isTop ? styles.rankTop : ''}`}>
                        {idx + 1}
                      </span>
                      <span className={styles.videoName} title={video.title}>
                        {video.title}
                      </span>
                    </div>
                    <span className={styles.metricVal}>
                      {metricMode === 'conversion_rate' 
                        ? formatPercentage(currentVal) 
                        : `${formatNumber(currentVal)} views`}
                    </span>
                  </div>

                  <div className={styles.barTrack}>
                    <div 
                      className={`${styles.barFill} ${isTop ? styles.barFillTop : ''}`}
                      style={{ width: `${Math.max(barPercent, 4)}%` }}
                    >
                      {barPercent > 25 && isTop && (
                        <span className={styles.topBadgeText}>
                          <Sparkles size={9} />
                          Leader
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.leaderboardFooter}>
            <span>Visual benchmark refreshed dynamically with live store traffic.</span>
          </div>
        </div>
      </div>
    </div>
  );
});

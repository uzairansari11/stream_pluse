import { AnalyticsService } from '../services/analyticsService.js';

/**
 * GET /api/analytics/videos
 * Returns a list of videos aggregated with their total views, clicks, and add_to_cart conversions.
 * Supports pagination, search, tier filtering, minViews filtering, and multi-column sorting.
 */
export const getVideoAnalytics = (req, res, next) => {
  try {
    const query = req.sanitizedQuery;
    const { records, total, totalPages } = AnalyticsService.getVideos(query);

    return res.json({
      success: true,
      data: records,
      pagination: {
        page: query.page,
        limit: query.limit,
        total_records: total,
        total_pages: totalPages,
        has_next: query.page * query.limit < total,
        has_prev: query.page > 1
      },
      filters: {
        search: query.search,
        tier: query.tier,
        min_views: query.minViews,
        sort_by: query.sortBy,
        order: query.sortOrder
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/summary
 * Returns global merchant metrics (Total Views, CTR, Conversions, Cart Value Influence)
 */
export const getGlobalSummary = (req, res, next) => {
  try {
    const summary = AnalyticsService.getGlobalSummary();
    return res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
};
export const getAnalyticsSummary = getGlobalSummary;

/**
 * GET /api/analytics/video-ids
 * Lightweight endpoint returning minimal list of available videos for selectors
 */
export const getAvailableVideos = (req, res, next) => {
  try {
    const videos = AnalyticsService.getAvailableVideos();
    return res.json({
      success: true,
      data: videos
    });
  } catch (error) {
    next(error);
  }
};
export const getAvailableVideoIds = getAvailableVideos;


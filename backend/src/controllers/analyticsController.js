import { db } from '../config/database.js';

/**
 * GET /api/analytics/videos
 * Returns a list of videos aggregated with their total views, clicks, and add_to_cart conversions.
 * Supports pagination, search, tier filtering, minViews filtering, and multi-column sorting.
 */
export const getVideoAnalytics = (req, res, next) => {
  try {
    const { page, limit, offset, sortBy, sortOrder, search, tier, minViews } = req.sanitizedQuery;
    const searchPattern = `%${search}%`;

    // Map allowed sort fields to SQL expressions
    const sortFieldMap = {
      views: 'views',
      clicks: 'clicks',
      add_to_carts: 'add_to_carts',
      conversion_rate: 'conversion_rate',
      title: 'title',
      price: 'product_price',
      created_at: 'created_at'
    };

    const activeSortField = sortFieldMap[sortBy] || 'views';

    // Build dynamic HAVING conditions for aggregated metrics
    const havingConditions = [];
    const queryParams = [searchPattern, searchPattern];

    if (minViews > 0) {
      havingConditions.push('views >= ?');
      queryParams.push(minViews);
    }

    if (tier === 'top') {
      havingConditions.push('conversion_rate >= 0.10');
    } else if (tier === 'moderate') {
      havingConditions.push('conversion_rate >= 0.05 AND conversion_rate < 0.10');
    } else if (tier === 'low') {
      havingConditions.push('conversion_rate < 0.05');
    }

    const havingClause = havingConditions.length > 0 
      ? `HAVING ${havingConditions.join(' AND ')}` 
      : '';

    // 1. Get total records count matching search and HAVING filters
    const countSql = `
      SELECT COUNT(*) as total FROM (
        SELECT 
          v.id,
          COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) AS views,
          ROUND(
            CASE 
              WHEN COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) > 0 
              THEN CAST(COUNT(CASE WHEN e.event_type = 'add_to_cart' THEN 1 END) AS REAL) / COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) 
              ELSE 0 
            END, 4
          ) AS conversion_rate
        FROM videos v
        JOIN products p ON v.product_id = p.id
        LEFT JOIN engagement_events e ON v.id = e.video_id
        WHERE (v.title LIKE ? OR p.name LIKE ?)
        GROUP BY v.id
        ${havingClause}
      )
    `;

    const countStmt = db.prepare(countSql);
    const { total } = countStmt.get(...queryParams);

    // 2. Query aggregated video records
    const dataSql = `
      SELECT 
        v.id,
        v.title,
        v.video_url,
        v.thumbnail_url,
        v.created_at,
        p.id AS product_id,
        p.name AS product_name,
        p.price AS product_price,
        COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) AS views,
        COUNT(CASE WHEN e.event_type = 'click' THEN 1 END) AS clicks,
        COUNT(CASE WHEN e.event_type = 'add_to_cart' THEN 1 END) AS add_to_carts,
        ROUND(
          CASE 
            WHEN COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) > 0 
            THEN CAST(COUNT(CASE WHEN e.event_type = 'add_to_cart' THEN 1 END) AS REAL) / COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) 
            ELSE 0 
          END, 4
        ) AS conversion_rate
      FROM videos v
      JOIN products p ON v.product_id = p.id
      LEFT JOIN engagement_events e ON v.id = e.video_id
      WHERE (v.title LIKE ? OR p.name LIKE ?)
      GROUP BY v.id
      ${havingClause}
      ORDER BY ${activeSortField} ${sortOrder}
      LIMIT ? OFFSET ?
    `;

    const dataStmt = db.prepare(dataSql);
    const records = dataStmt.all(...queryParams, limit, offset);

    // Format metrics cleanly
    const formattedRecords = records.map((record) => ({
      ...record,
      views: Number(record.views),
      clicks: Number(record.clicks),
      add_to_carts: Number(record.add_to_carts),
      conversion_rate: Number(record.conversion_rate),
      click_through_rate: record.views > 0 
        ? Number((record.clicks / record.views).toFixed(4)) 
        : 0
    }));

    return res.json({
      success: true,
      data: formattedRecords,
      pagination: {
        page,
        limit,
        total_records: total,
        total_pages: Math.ceil(total / limit) || 1,
        has_next: page * limit < total,
        has_prev: page > 1
      },
      filters: {
        search,
        tier,
        min_views: minViews,
        sort_by: sortBy,
        order: sortOrder
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/summary
 * Returns global merchant KPIs for dashboard cards
 */
export const getGlobalSummary = (req, res, next) => {
  try {
    const summaryStmt = db.prepare(`
      SELECT 
        COUNT(DISTINCT v.id) as total_videos,
        COUNT(DISTINCT p.id) as total_products,
        COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) as total_views,
        COUNT(CASE WHEN e.event_type = 'click' THEN 1 END) as total_clicks,
        COUNT(CASE WHEN e.event_type = 'add_to_cart' THEN 1 END) as total_conversions,
        COALESCE(SUM(CASE WHEN e.event_type = 'add_to_cart' THEN p.price ELSE 0 END), 0) as total_cart_value
      FROM videos v
      JOIN products p ON v.product_id = p.id
      LEFT JOIN engagement_events e ON v.id = e.video_id
    `);

    const summary = summaryStmt.get();

    const totalViews = Number(summary.total_views);
    const totalClicks = Number(summary.total_clicks);
    const totalConversions = Number(summary.total_conversions);

    const overallConversionRate = totalViews > 0 
      ? Number((totalConversions / totalViews).toFixed(4)) 
      : 0;

    const overallCTR = totalViews > 0 
      ? Number((totalClicks / totalViews).toFixed(4)) 
      : 0;

    return res.json({
      success: true,
      data: {
        total_videos: Number(summary.total_videos),
        total_products: Number(summary.total_products),
        total_views: totalViews,
        total_clicks: totalClicks,
        total_conversions: totalConversions,
        total_cart_value: Number(Number(summary.total_cart_value).toFixed(2)),
        overall_conversion_rate: overallConversionRate,
        overall_ctr: overallCTR
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/video-ids
 * Lightweight list of video IDs & titles for the simulation selector
 */
export const getAvailableVideos = (req, res, next) => {
  try {
    const videos = db.prepare(`
      SELECT v.id, v.title, p.name as product_name 
      FROM videos v 
      JOIN products p ON v.product_id = p.id 
      ORDER BY v.id ASC
    `).all();

    return res.json({
      success: true,
      data: videos
    });
  } catch (error) {
    next(error);
  }
};

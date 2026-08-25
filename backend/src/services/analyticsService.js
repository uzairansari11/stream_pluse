import { db } from '../config/database.js';

/**
 * Service handling SQL aggregation, metrics calculation, and video queries
 */
export class AnalyticsService {
  /**
   * Query aggregated video analytics with multi-dimensional filtering, sorting, and pagination
   */
  static getVideos({ page, limit, offset, sortBy, sortOrder, search, tier, minViews }) {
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
    const countResult = countStmt.get(...queryParams);
    const total = countResult ? Number(countResult.total) : 0;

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

    return {
      records: formattedRecords,
      total,
      totalPages: Math.ceil(total / limit) || 1
    };
  }

  /**
   * Compute high-level merchant KPIs across all videos
   */
  static getGlobalSummary() {
    const summarySql = `
      SELECT 
        COUNT(DISTINCT v.id) as total_videos,
        COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) as total_views,
        COUNT(CASE WHEN e.event_type = 'click' THEN 1 END) as total_clicks,
        COUNT(CASE WHEN e.event_type = 'add_to_cart' THEN 1 END) as total_conversions,
        COALESCE(SUM(CASE WHEN e.event_type = 'add_to_cart' THEN p.price ELSE 0 END), 0) as total_cart_value,
        ROUND(
          CASE 
            WHEN COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) > 0 
            THEN CAST(COUNT(CASE WHEN e.event_type = 'add_to_cart' THEN 1 END) AS REAL) / COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) 
            ELSE 0 
          END, 4
        ) as overall_conversion_rate,
        ROUND(
          CASE 
            WHEN COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) > 0 
            THEN CAST(COUNT(CASE WHEN e.event_type = 'click' THEN 1 END) AS REAL) / COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) 
            ELSE 0 
          END, 4
        ) as overall_ctr
      FROM videos v
      JOIN products p ON v.product_id = p.id
      LEFT JOIN engagement_events e ON v.id = e.video_id
    `;

    const summaryStmt = db.prepare(summarySql);
    const summary = summaryStmt.get();

    return {
      total_videos: Number(summary.total_videos || 0),
      total_views: Number(summary.total_views || 0),
      total_clicks: Number(summary.total_clicks || 0),
      total_conversions: Number(summary.total_conversions || 0),
      total_cart_value: Number(Number(summary.total_cart_value || 0).toFixed(2)),
      overall_conversion_rate: Number(summary.overall_conversion_rate || 0),
      overall_ctr: Number(summary.overall_ctr || 0)
    };
  }

  /**
   * Fetch lightweight video catalog for frontend selectors and preview modals
   */
  static getAvailableVideos() {
    const stmt = db.prepare(`
      SELECT 
        v.id, 
        v.title, 
        v.video_url, 
        v.thumbnail_url,
        p.id AS product_id,
        p.name AS product_name,
        p.price AS product_price
      FROM videos v
      JOIN products p ON v.product_id = p.id
      ORDER BY v.id ASC
    `);
    return stmt.all();
  }
}

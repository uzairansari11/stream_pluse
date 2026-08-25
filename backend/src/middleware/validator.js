/**
 * Validation middleware for incoming API payloads and query parameters
 */

export const validateEventPayload = (req, res, next) => {
  const { video_id, event_type } = req.body;

  if (video_id === undefined || video_id === null) {
    return res.status(400).json({
      success: false,
      error: 'Missing required field: video_id is required and must be an integer'
    });
  }

  const parsedVideoId = parseInt(video_id, 10);
  if (isNaN(parsedVideoId) || parsedVideoId <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Invalid video_id: Must be a positive integer'
    });
  }

  const allowedEventTypes = ['view', 'click', 'add_to_cart'];
  if (!event_type || !allowedEventTypes.includes(event_type)) {
    return res.status(400).json({
      success: false,
      error: `Invalid or missing event_type. Allowed types: ${allowedEventTypes.join(', ')}`
    });
  }

  // Attach sanitized data
  req.sanitizedEvent = {
    video_id: parsedVideoId,
    event_type
  };

  next();
};

export const validateAnalyticsQuery = (req, res, next) => {
  let { 
    page = '1', 
    limit = '10', 
    sort_by = 'views', 
    order = 'desc', 
    search = '',
    tier = 'all',
    min_views = '0'
  } = req.query;

  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

  const validSortFields = ['views', 'clicks', 'add_to_carts', 'conversion_rate', 'title', 'price', 'created_at'];
  if (!validSortFields.includes(sort_by)) {
    sort_by = 'views';
  }

  const validOrders = ['asc', 'desc'];
  const sortOrder = validOrders.includes(order.toLowerCase()) ? order.toUpperCase() : 'DESC';

  const validTiers = ['all', 'top', 'moderate', 'low'];
  const normalizedTier = validTiers.includes(tier.toLowerCase()) ? tier.toLowerCase() : 'all';

  const parsedMinViews = Math.max(0, parseInt(min_views, 10) || 0);

  req.sanitizedQuery = {
    page: parsedPage,
    limit: parsedLimit,
    offset: (parsedPage - 1) * parsedLimit,
    sortBy: sort_by,
    sortOrder,
    search: search.trim(),
    tier: normalizedTier,
    minViews: parsedMinViews
  };

  next();
};

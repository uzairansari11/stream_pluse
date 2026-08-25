/**
 * API Client for interacting with Shoppable Video Analytics backend
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

/**
 * Fetch paginated video analytics with optional sorting and search
 */
export const fetchVideoAnalytics = async ({
  page = 1,
  limit = 10,
  sortBy = 'views',
  order = 'desc',
  search = '',
  tier = 'all',
  minViews = 0
} = {}) => {
  const queryParams = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sort_by: sortBy,
    order: order,
    search: search,
    tier: tier,
    min_views: String(minViews)
  });

  const response = await fetch(`${API_BASE_URL}/analytics/videos?${queryParams.toString()}`);
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `Failed to fetch video analytics (${response.status})`);
  }
  return response.json();
};

/**
 * Fetch global merchant KPI metrics
 */
export const fetchGlobalSummary = async () => {
  const response = await fetch(`${API_BASE_URL}/analytics/summary`);
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `Failed to fetch summary metrics (${response.status})`);
  }
  return response.json();
};

/**
 * Fetch list of available videos for traffic simulation
 */
export const fetchAvailableVideos = async () => {
  const response = await fetch(`${API_BASE_URL}/analytics/video-ids`);
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to fetch available videos');
  }
  return response.json();
};

/**
 * POST /api/events - Ingest a single engagement event (view | click | add_to_cart)
 */
export const postEngagementEvent = async ({ videoId, eventType }) => {
  const response = await fetch(`${API_BASE_URL}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      video_id: videoId,
      event_type: eventType
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `Failed to ingest event (${response.status})`);
  }
  return response.json();
};

/**
 * POST /api/events/batch - Ingest multiple simulated events
 */
export const postBatchEvents = async (events) => {
  const response = await fetch(`${API_BASE_URL}/events/batch`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ events })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `Failed to ingest batch events (${response.status})`);
  }
  return response.json();
};

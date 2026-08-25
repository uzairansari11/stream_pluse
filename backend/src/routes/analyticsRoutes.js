import { Router } from 'express';
import { 
  getVideoAnalytics, 
  getGlobalSummary, 
  getAvailableVideos 
} from '../controllers/analyticsController.js';
import { validateAnalyticsQuery } from '../middleware/validator.js';

const router = Router();

// GET /api/analytics/videos - Paginated and aggregated video performance metrics
router.get('/videos', validateAnalyticsQuery, getVideoAnalytics);

// GET /api/analytics/summary - High-level merchant summary metrics
router.get('/summary', getGlobalSummary);

// GET /api/analytics/video-ids - Lightweight list for simulator dropdown
router.get('/video-ids', getAvailableVideos);

export default router;

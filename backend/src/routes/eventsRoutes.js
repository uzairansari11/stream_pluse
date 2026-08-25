import { Router } from 'express';
import { createEvent, createBatchEvents } from '../controllers/eventsController.js';
import { validateEventPayload } from '../middleware/validator.js';

const router = Router();

// POST /api/events - Ingests single engagement event (simulate webhook traffic)
router.post('/', validateEventPayload, createEvent);

// POST /api/events/batch - Ingests multiple simulated events in one shot
router.post('/batch', createBatchEvents);

export default router;

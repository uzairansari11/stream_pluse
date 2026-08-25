import { db } from '../config/database.js';

/**
 * POST /api/events
 * Ingests a new engagement event (simulate webhook traffic)
 */
export const createEvent = (req, res, next) => {
  try {
    const { video_id, event_type } = req.sanitizedEvent;

    // Verify that the video actually exists
    const checkVideo = db.prepare('SELECT id, title FROM videos WHERE id = ?').get(video_id);
    if (!checkVideo) {
      return res.status(404).json({
        success: false,
        error: `Video with ID ${video_id} does not exist`
      });
    }

    const insertStmt = db.prepare(`
      INSERT INTO engagement_events (video_id, event_type, timestamp)
      VALUES (?, ?, datetime('now'))
    `);

    const result = insertStmt.run(video_id, event_type);

    const createdEvent = db.prepare(`
      SELECT e.id, e.video_id, v.title as video_title, e.event_type, e.timestamp
      FROM engagement_events e
      JOIN videos v ON e.video_id = v.id
      WHERE e.id = ?
    `).get(result.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message: 'Engagement event ingested successfully',
      data: createdEvent
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/events/batch
 * Helper endpoint for the frontend simulator to trigger multiple events at once
 */
export const createBatchEvents = (req, res, next) => {
  try {
    const { events } = req.body;
    if (!Array.isArray(events) || events.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Body must contain a non-empty array of events'
      });
    }

    const insertStmt = db.prepare(`
      INSERT INTO engagement_events (video_id, event_type, timestamp)
      VALUES (?, ?, datetime('now'))
    `);

    const insertMany = db.transaction((eventsList) => {
      let count = 0;
      for (const ev of eventsList) {
        if (ev.video_id && ['view', 'click', 'add_to_cart'].includes(ev.event_type)) {
          insertStmt.run(ev.video_id, ev.event_type);
          count++;
        }
      }
      return count;
    });

    const insertedCount = insertMany(events);

    return res.status(201).json({
      success: true,
      message: `Ingested ${insertedCount} simulated engagement events in batch`,
      count: insertedCount
    });
  } catch (error) {
    next(error);
  }
};

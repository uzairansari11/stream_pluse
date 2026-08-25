import { db } from '../config/database.js';

// Pre-compiled prepared statements for microsecond execution performance
const checkVideoStmt = db.prepare('SELECT id, title FROM videos WHERE id = ?');
const insertEventStmt = db.prepare(`
  INSERT INTO engagement_events (video_id, event_type, timestamp)
  VALUES (?, ?, datetime('now'))
`);
const getEventWithVideoStmt = db.prepare(`
  SELECT e.id, e.video_id, v.title as video_title, e.event_type, e.timestamp
  FROM engagement_events e
  JOIN videos v ON e.video_id = v.id
  WHERE e.id = ?
`);

/**
 * Service managing engagement event ingestion and transaction batching
 */
export class EventsService {
  /**
   * Ingest a single storefront engagement event with validation
   */
  static recordEvent(videoId, eventType) {
    const video = checkVideoStmt.get(videoId);
    if (!video) {
      const error = new Error(`Video with ID ${videoId} does not exist`);
      error.statusCode = 404;
      throw error;
    }

    const result = insertEventStmt.run(videoId, eventType);
    return getEventWithVideoStmt.get(result.lastInsertRowid);
  }

  /**
   * High-throughput batch event ingestion wrapped in an atomic SQLite transaction
   */
  static recordBatchEvents(eventsList) {
    if (!Array.isArray(eventsList) || eventsList.length === 0) {
      const error = new Error('Body must contain a non-empty array of events');
      error.statusCode = 400;
      throw error;
    }

    const insertMany = db.transaction((events) => {
      let count = 0;
      for (const ev of events) {
        if (ev.video_id && ['view', 'click', 'add_to_cart'].includes(ev.event_type)) {
          insertEventStmt.run(ev.video_id, ev.event_type);
          count++;
        }
      }
      return count;
    });

    return insertMany(eventsList);
  }
}

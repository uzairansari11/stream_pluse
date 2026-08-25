/**
 * Centralized error handling middleware
 */

export const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`
  });
};

export const errorHandler = (err, req, res, next) => {
  console.error('🔥 Server Error:', err);

  // SQLite foreign key constraint violation
  if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    return res.status(404).json({
      success: false,
      error: 'Foreign key constraint failed: The referenced record (e.g. video_id or product_id) does not exist'
    });
  }

  // SQLite generic constraint violation
  if (err.code && err.code.startsWith('SQLITE_CONSTRAINT')) {
    return res.status(400).json({
      success: false,
      error: `Database constraint error: ${err.message}`
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || 'Internal server error occurred'
  });
};

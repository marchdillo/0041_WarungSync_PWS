/**
 * Global error handler.
 * Semua error akan dikembalikan dalam format JSON seragam:
 * { success: false, message: string, data: null }
 */
function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err.message);
  if (err.stack) console.error(err.stack);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Terjadi kesalahan pada server',
    data: null
  });
}

module.exports = errorHandler;

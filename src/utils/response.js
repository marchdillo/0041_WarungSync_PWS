/**
 * Helper response JSON konsisten untuk seluruh endpoint.
 * Format: { success: boolean, message: string, data: any }
 */

/**
 * Response sukses
 * @param {object} res - Express response object
 * @param {any} data - Data respons
 * @param {string} message - Pesan sukses
 * @param {number} statusCode - Kode HTTP (default 200)
 */
function successResponse(res, data, message = 'Berhasil', statusCode = 200) {
  return res.status(statusCode).json({ success: true, message, data });
}

/**
 * Response error
 * @param {object} res - Express response object
 * @param {string} message - Pesan error (Bahasa Indonesia)
 * @param {number} statusCode - Kode HTTP (default 400)
 * @param {any} data - Data tambahan (default null)
 */
function errorResponse(res, message, statusCode = 400, data = null) {
  return res.status(statusCode).json({ success: false, message, data });
}

module.exports = { successResponse, errorResponse };

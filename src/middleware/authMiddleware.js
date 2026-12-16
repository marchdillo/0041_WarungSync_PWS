const jwt = require('jsonwebtoken');

/**
 * Middleware verifikasi JWT Access Token.
 * Hasil decode disimpan di req.user (id, username, email, role).
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: Bearer <token>

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access Token tidak ada, silakan masuk terlebih dahulu',
      data: null
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Access Token kedaluwarsa, silakan refresh token',
          data: null
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Token tidak valid',
        data: null
      });
    }
    req.user = user;
    next();
  });
}

/**
 * Middleware RBAC: hanya izinkan role yang disebutkan.
 * Contoh: requireRole('PEMILIK') atau requireRole('PEMILIK','KASIR')
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak: fitur ini hanya untuk role ' + roles.join(' / '),
        data: null
      });
    }
    next();
  };
}

module.exports = { authenticateToken, requireRole };

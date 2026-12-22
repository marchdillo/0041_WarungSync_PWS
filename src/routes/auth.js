const express = require('express');
const router = express.Router();
const { register, login, refresh, logout, me } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { registerSchema, loginSchema } = require('../utils/validation');

router.post('/register', (req, res, next) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: result.error.errors[0].message,
      data: null
    });
  }
  next();
}, register);

router.post('/login', (req, res, next) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: result.error.errors[0].message,
      data: null
    });
  }
  next();
}, login);

router.post('/refresh', refresh);

router.post('/logout', authenticateToken, logout);

router.get('/me', authenticateToken, me);

module.exports = router;

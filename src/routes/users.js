const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const {
  listKasir, getKasirById, createKasir, updateKasir, deleteKasir
} = require('../controllers/userController');
const { userCreateSchema, userUpdateSchema } = require('../utils/validation');

// Semua route ini hanya untuk PEMILIK
router.use(authenticateToken);
router.use(requireRole('PEMILIK'));

router.get('/', listKasir);
router.get('/:id', getKasirById);
router.post('/', (req, res, next) => {
  const result = userCreateSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}, createKasir);
router.put('/:id', (req, res, next) => {
  const result = userUpdateSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}, updateKasir);
router.delete('/:id', deleteKasir);

module.exports = router;

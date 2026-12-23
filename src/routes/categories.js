const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const {
  listCategories, getCategoryById, createCategory, updateCategory, deleteCategory
} = require('../controllers/categoryController');
const { categorySchema } = require('../utils/validation');

router.use(authenticateToken);

// Baca: boleh PEMILIK dan KASIR
router.get('/', listCategories);
router.get('/:id', getCategoryById);

// Tulis: hanya PEMILIK
router.post('/', requireRole('PEMILIK'), (req, res, next) => {
  const result = categorySchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}, createCategory);
router.put('/:id', requireRole('PEMILIK'), (req, res, next) => {
  const result = categorySchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}, updateCategory);
router.delete('/:id', requireRole('PEMILIK'), deleteCategory);

module.exports = router;

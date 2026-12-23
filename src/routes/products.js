const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const {
  listProducts, getProductById, createProduct, updateProduct, deleteProduct, getLowStock
} = require('../controllers/productController');
const { productSchema, productSchemaBase } = require('../utils/validation');

router.use(authenticateToken);

// Baca: boleh PEMILIK dan KASIR
router.get('/', listProducts);
router.get('/low-stock', getLowStock);
router.get('/:id', getProductById);

// Tulis: hanya PEMILIK
router.post('/', requireRole('PEMILIK'), (req, res, next) => {
  const result = productSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}, createProduct);
router.put('/:id', requireRole('PEMILIK'), (req, res, next) => {
  const result = productSchemaBase.partial().safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}, updateProduct);
router.delete('/:id', requireRole('PEMILIK'), deleteProduct);

module.exports = router;

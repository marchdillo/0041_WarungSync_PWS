const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const {
  listSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier
} = require('../controllers/supplierController');
const { supplierSchema } = require('../utils/validation');

router.use(authenticateToken);

// Baca daftar untuk filter: boleh PEMILIK dan KASIR
router.get('/', listSuppliers);

// Detail & tulis: hanya PEMILIK (sesuai SRS 4.4)
router.get('/:id', requireRole('PEMILIK'), getSupplierById);
router.post('/', requireRole('PEMILIK'), (req, res, next) => {
  const result = supplierSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}, createSupplier);
router.put('/:id', requireRole('PEMILIK'), (req, res, next) => {
  const result = supplierSchema.partial().safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}, updateSupplier);
router.delete('/:id', requireRole('PEMILIK'), deleteSupplier);

module.exports = router;

const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const {
  createTransaction, listTransactions, getTransactionById,
  updateTransactionNotes, cancelTransaction
} = require('../controllers/transactionController');
const { transactionCreateSchema, transactionNotesSchema } = require('../utils/validation');

router.use(authenticateToken);

// Catat transaksi: PEMILIK dan KASIR (service akan enforcce tipe berdasarkan role)
router.post('/', (req, res, next) => {
  const result = transactionCreateSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}, createTransaction);

// Riwayat transaksi: PEMILIK lihat semua, KASIR lihat milik sendiri
router.get('/', listTransactions);
router.get('/:id', getTransactionById);

function validateTransactionNotes(req, res, next) {
  const result = transactionNotesSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.error.errors[0].message, data: null });
  }
  next();
}

// Ubah catatan & batalkan: hanya PEMILIK
// Mendukung PUT /api/transactions/:id (sesuai SRS 4.4) dan PUT /api/transactions/:id/notes
router.put('/:id', requireRole('PEMILIK'), validateTransactionNotes, updateTransactionNotes);
router.put('/:id/notes', requireRole('PEMILIK'), validateTransactionNotes, updateTransactionNotes);
router.delete('/:id', requireRole('PEMILIK'), cancelTransaction);

module.exports = router;

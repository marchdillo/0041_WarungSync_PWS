const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const {
  getStockReport, getTransactionReport,
  exportStockCsv, exportTransactionCsv, exportStockPdf, exportTransactionPdf
} = require('../controllers/reportController');

router.use(authenticateToken);
router.use(requireRole('PEMILIK'));

router.get('/stock', getStockReport);
router.get('/transactions', getTransactionReport);
router.get('/export/stock/csv', exportStockCsv);
router.get('/export/transactions/csv', exportTransactionCsv);
router.get('/export/stock/pdf', exportStockPdf);
router.get('/export/transactions/pdf', exportTransactionPdf);

module.exports = router;

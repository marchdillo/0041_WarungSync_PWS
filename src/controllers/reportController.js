const { successResponse, errorResponse } = require('../utils/response');
const reportService = require('../services/reportService');

async function getStockReport(req, res, next) {
  try {
    const data = await reportService.getStockReport();
    successResponse(res, data, 'Laporan stok barang');
  } catch (err) {
    next(err);
  }
}

async function getTransactionReport(req, res, next) {
  try {
    const data = await reportService.getTransactionReport({
      start_date: req.query.start_date || '',
      end_date: req.query.end_date || '',
      transaction_type: req.query.transaction_type || ''
    });
    successResponse(res, data, 'Laporan transaksi');
  } catch (err) {
    next(err);
  }
}

async function exportStockCsv(req, res, next) {
  try {
    const result = await reportService.exportStockCsv();
    res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
    res.setHeader('Content-Type', result.mimeType);
    res.send(result.content);
  } catch (err) {
    next(err);
  }
}

async function exportTransactionCsv(req, res, next) {
  try {
    const result = await reportService.exportTransactionCsv({
      start_date: req.query.start_date || '',
      end_date: req.query.end_date || '',
      transaction_type: req.query.transaction_type || ''
    });
    res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
    res.setHeader('Content-Type', result.mimeType);
    res.send(result.content);
  } catch (err) {
    next(err);
  }
}

async function exportStockPdf(req, res, next) {
  try {
    const result = await reportService.exportStockPdf();
    res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
    res.setHeader('Content-Type', result.mimeType);
    res.send(result.content);
  } catch (err) {
    next(err);
  }
}

async function exportTransactionPdf(req, res, next) {
  try {
    const result = await reportService.exportTransactionPdf({
      start_date: req.query.start_date || '',
      end_date: req.query.end_date || '',
      transaction_type: req.query.transaction_type || ''
    });
    res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
    res.setHeader('Content-Type', result.mimeType);
    res.send(result.content);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStockReport, getTransactionReport,
  exportStockCsv, exportTransactionCsv, exportStockPdf, exportTransactionPdf
};

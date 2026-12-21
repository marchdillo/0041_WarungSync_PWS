const { successResponse, errorResponse } = require('../utils/response');
const transactionService = require('../services/transactionService');

async function createTransaction(req, res, next) {
  try {
    const data = await transactionService.createTransaction(req.body, req.user.id, req.user.role);
    successResponse(res, data, 'Transaksi berhasil dicatat', 201);
  } catch (err) {
    next(err);
  }
}

async function listTransactions(req, res, next) {
  try {
    const data = await transactionService.listTransactions({
      search: req.query.search || '',
      transaction_type: req.query.transaction_type || '',
      start_date: req.query.start_date || '',
      end_date: req.query.end_date || '',
      user_id: req.query.user_id || '',
      page: req.query.page || '',
      limit: req.query.limit || ''
    }, req.user.id, req.user.role);
    successResponse(res, data, 'Riwayat transaksi');
  } catch (err) {
    next(err);
  }
}

async function getTransactionById(req, res, next) {
  try {
    const data = await transactionService.getTransactionById(req.params.id, req.user.id, req.user.role);
    if (!data) return errorResponse(res, 'Transaksi tidak ditemukan', 404);
    successResponse(res, data, 'Detail transaksi');
  } catch (err) {
    next(err);
  }
}

async function updateTransactionNotes(req, res, next) {
  try {
    const data = await transactionService.updateTransactionNotes(req.params.id, req.body.notes, req.user.id);
    successResponse(res, data, data.message);
  } catch (err) {
    next(err);
  }
}

async function cancelTransaction(req, res, next) {
  try {
    const data = await transactionService.cancelTransaction(req.params.id, req.user.id);
    successResponse(res, data, data.message);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createTransaction, listTransactions, getTransactionById,
  updateTransactionNotes, cancelTransaction
};

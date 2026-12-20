const { successResponse, errorResponse } = require('../utils/response');
const supplierService = require('../services/supplierService');

async function listSuppliers(req, res, next) {
  try {
    const data = await supplierService.listSuppliers(req.query.search || '');
    successResponse(res, data, 'Daftar supplier');
  } catch (err) {
    next(err);
  }
}

async function getSupplierById(req, res, next) {
  try {
    const data = await supplierService.getSupplierById(req.params.id);
    if (!data) return errorResponse(res, 'Supplier tidak ditemukan', 404);
    successResponse(res, data, 'Detail supplier');
  } catch (err) {
    next(err);
  }
}

async function createSupplier(req, res, next) {
  try {
    const data = await supplierService.createSupplier(req.body);
    successResponse(res, data, 'Supplier berhasil dibuat', 201);
  } catch (err) {
    next(err);
  }
}

async function updateSupplier(req, res, next) {
  try {
    const data = await supplierService.updateSupplier(req.params.id, req.body);
    successResponse(res, data, 'Supplier berhasil diubah');
  } catch (err) {
    next(err);
  }
}

async function deleteSupplier(req, res, next) {
  try {
    const data = await supplierService.deleteSupplier(req.params.id);
    successResponse(res, data, data.message);
  } catch (err) {
    next(err);
  }
}

module.exports = { listSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier };

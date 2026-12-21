const { successResponse, errorResponse } = require('../utils/response');
const productService = require('../services/productService');

async function listProducts(req, res, next) {
  try {
    const data = await productService.listProducts({
      search: req.query.search || '',
      category_id: req.query.category_id || '',
      supplier_id: req.query.supplier_id || '',
      page: req.query.page || '',
      limit: req.query.limit || ''
    });
    successResponse(res, data, 'Daftar barang');
  } catch (err) {
    next(err);
  }
}

async function getProductById(req, res, next) {
  try {
    const data = await productService.getProductById(req.params.id);
    if (!data) return errorResponse(res, 'Barang tidak ditemukan', 404);
    successResponse(res, data, 'Detail barang');
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const data = await productService.createProduct(req.body);
    successResponse(res, data, 'Barang berhasil dibuat', 201);
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const data = await productService.updateProduct(req.params.id, req.body);
    successResponse(res, data, 'Barang berhasil diubah');
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const data = await productService.deleteProduct(req.params.id);
    successResponse(res, data, data.message);
  } catch (err) {
    next(err);
  }
}

async function getLowStock(req, res, next) {
  try {
    const data = await productService.getLowStockProducts();
    successResponse(res, data, 'Daftar barang stok menipis');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listProducts, getProductById, createProduct, updateProduct, deleteProduct, getLowStock
};

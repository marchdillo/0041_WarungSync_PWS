const { successResponse, errorResponse } = require('../utils/response');
const categoryService = require('../services/categoryService');

async function listCategories(req, res, next) {
  try {
    const data = await categoryService.listCategories(req.query.search || '');
    successResponse(res, data, 'Daftar kategori');
  } catch (err) {
    next(err);
  }
}

async function getCategoryById(req, res, next) {
  try {
    const data = await categoryService.getCategoryById(req.params.id);
    if (!data) return errorResponse(res, 'Kategori tidak ditemukan', 404);
    successResponse(res, data, 'Detail kategori');
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const data = await categoryService.createCategory(req.body);
    successResponse(res, data, 'Kategori berhasil dibuat', 201);
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const data = await categoryService.updateCategory(req.params.id, req.body);
    successResponse(res, data, 'Kategori berhasil diubah');
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const data = await categoryService.deleteCategory(req.params.id);
    successResponse(res, data, data.message);
  } catch (err) {
    next(err);
  }
}

module.exports = { listCategories, getCategoryById, createCategory, updateCategory, deleteCategory };

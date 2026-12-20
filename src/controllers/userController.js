const { successResponse, errorResponse } = require('../utils/response');
const userService = require('../services/userService');

async function listKasir(req, res, next) {
  try {
    const data = await userService.listKasir(req.query.search || '');
    successResponse(res, data, 'Daftar akun kasir');
  } catch (err) {
    next(err);
  }
}

async function getKasirById(req, res, next) {
  try {
    const data = await userService.getKasirById(req.params.id);
    if (!data) return errorResponse(res, 'Akun kasir tidak ditemukan', 404);
    successResponse(res, data, 'Detail akun kasir');
  } catch (err) {
    next(err);
  }
}

async function createKasir(req, res, next) {
  try {
    const data = await userService.createKasir(req.body, req.user.id);
    successResponse(res, data, 'Akun kasir berhasil dibuat', 201);
  } catch (err) {
    next(err);
  }
}

async function updateKasir(req, res, next) {
  try {
    const data = await userService.updateKasir(req.params.id, req.body);
    successResponse(res, data, 'Akun kasir berhasil diubah');
  } catch (err) {
    next(err);
  }
}

async function deleteKasir(req, res, next) {
  try {
    const data = await userService.deleteKasir(req.params.id, req.user.id);
    successResponse(res, data, data.message);
  } catch (err) {
    next(err);
  }
}

module.exports = { listKasir, getKasirById, createKasir, updateKasir, deleteKasir };

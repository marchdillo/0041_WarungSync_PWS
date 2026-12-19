const { successResponse, errorResponse } = require('../utils/response');
const authService = require('../services/authService');

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    successResponse(res, result, 'Registrasi berhasil', 201);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    successResponse(res, result, 'Login berhasil');
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return errorResponse(res, 'Refresh Token wajib diisi', 400);
    }
    const result = await authService.refresh(refreshToken);
    successResponse(res, result, 'Token berhasil diperbarui');
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    await authService.logout(refreshToken, req.user.id);
    successResponse(res, null, 'Berhasil keluar');
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getProfile(req.user.id);
    if (!user) {
      return errorResponse(res, 'Pengguna tidak ditemukan', 404);
    }
    successResponse(res, user, 'Profil pengguna');
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, logout, me };

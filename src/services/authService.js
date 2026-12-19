const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User, RefreshToken } = require('../models');

const ACCESS_SECRET = process.env.JWT_SECRET;
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 30;

function parseDurationToMs(str, fallbackMs) {
  if (!str) return fallbackMs;
  const m = String(str).match(/^(\d+)([smhd])$/);
  if (!m) return fallbackMs;
  const n = parseInt(m[1], 10);
  const unit = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[m[2]];
  return n * unit;
}

function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    ACCESS_SECRET,
    { expiresIn: ACCESS_EXPIRES }
  );
}

/**
 * Daftarkan akun PEMILIK baru.
 */
async function register({ full_name, username, email, password }) {
  const existing = await User.findOne({
    where: {
      [Op.or]: [{ username }, { email }]
    }
  });
  if (existing) {
    const err = new Error('Username atau email sudah terdaftar');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const created = await User.create({
    full_name,
    username,
    email,
    password_hash: passwordHash,
    role: 'PEMILIK'
  });

  const user = {
    id: created.id,
    full_name: created.full_name,
    username: created.username,
    email: created.email,
    role: created.role
  };
  const accessToken = generateAccessToken(user);
  const refreshToken = jwt.sign({ id: user.id, jti: crypto.randomUUID() }, ACCESS_SECRET, { expiresIn: REFRESH_EXPIRES });
  const expiresAt = new Date(Date.now() + parseDurationToMs(REFRESH_EXPIRES, 7 * 24 * 60 * 60 * 1000));

  await RefreshToken.create({
    user_id: user.id,
    token: refreshToken,
    expires_at: expiresAt
  });

  return { user, accessToken, refreshToken };
}

/**
 * Login: cek lockout, verifikasi kredensial, buat Access Token + Refresh Token (simpan di DB).
 */
async function login({ username, password }) {
  const user = await User.findOne({
    where: {
      [Op.or]: [{ username }, { email: username }]
    }
  });
  if (!user) {
    const err = new Error('Username atau password salah');
    err.statusCode = 401;
    throw err;
  }

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    const err = new Error(`Akun terkunci sementara karena terlalu banyak percobaan gagal. Coba lagi setelah ${user.locked_until}`);
    err.statusCode = 403;
    throw err;
  }

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) {
    const newFailed = (user.failed_attempts || 0) + 1;
    let lockedUntil = null;
    if (newFailed >= MAX_FAILED_ATTEMPTS) {
      lockedUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
    }
    await user.update({ failed_attempts: newFailed, locked_until: lockedUntil });

    const err = new Error('Username atau password salah');
    err.statusCode = 401;
    throw err;
  }

  await user.update({ failed_attempts: 0, locked_until: null });

  const userSafe = {
    id: user.id,
    full_name: user.full_name,
    username: user.username,
    email: user.email,
    role: user.role
  };
  const accessToken = generateAccessToken(userSafe);
  const refreshToken = jwt.sign({ id: user.id, jti: crypto.randomUUID() }, ACCESS_SECRET, { expiresIn: REFRESH_EXPIRES });
  const expiresAt = new Date(Date.now() + parseDurationToMs(REFRESH_EXPIRES, 7 * 24 * 60 * 60 * 1000));

  await RefreshToken.create({
    user_id: user.id,
    token: refreshToken,
    expires_at: expiresAt
  });

  return { user: userSafe, accessToken, refreshToken };
}

/**
 * Refresh Access Token menggunakan Refresh Token (verifikasi dari DB).
 */
async function refresh(refreshToken) {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, ACCESS_SECRET);
  } catch (err) {
    const e = new Error('Refresh Token tidak valid atau kedaluwarsa');
    e.statusCode = 401;
    throw e;
  }

  const tokenRow = await RefreshToken.findOne({
    where: {
      token: refreshToken,
      expires_at: { [Op.gt]: new Date() }
    }
  });
  if (!tokenRow) {
    const err = new Error('Refresh Token tidak valid atau sudah dicabut');
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findByPk(decoded.id, {
    attributes: ['id', 'full_name', 'username', 'email', 'role']
  });
  if (!user) {
    const err = new Error('Pengguna tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  const userSafe = user.get({ plain: true });
  const accessToken = generateAccessToken(userSafe);
  return { accessToken, user: userSafe };
}

/**
 * Logout: hapus Refresh Token dari DB (cabut akses sisi server).
 */
async function logout(refreshToken, userId) {
  if (refreshToken) {
    await RefreshToken.destroy({
      where: { token: refreshToken, user_id: userId }
    });
  } else {
    await RefreshToken.destroy({
      where: { user_id: userId }
    });
  }
  return { message: 'Berhasil keluar' };
}

/**
 * Ambil profil pengguna yang sedang login (tanpa password_hash).
 */
async function getProfile(userId) {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'full_name', 'username', 'email', 'role', 'created_at']
  });
  return user ? user.get({ plain: true }) : null;
}

module.exports = { register, login, refresh, logout, getProfile, MAX_FAILED_ATTEMPTS, LOCKOUT_MINUTES };

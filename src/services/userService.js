const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, StockTransaction } = require('../models');

async function listKasir(search = '') {
  const where = { role: 'KASIR' };
  if (search) {
    where[Op.or] = [
      { full_name: { [Op.iLike]: `%${search}%` } },
      { username: { [Op.iLike]: `%${search}%` } }
    ];
  }
  const rows = await User.findAll({
    where,
    attributes: ['id', 'full_name', 'username', 'email', 'role', 'created_at'],
    order: [['created_at', 'DESC']]
  });
  return rows.map((r) => r.get({ plain: true }));
}

async function getKasirById(id) {
  const kasir = await User.findOne({
    where: { id, role: 'KASIR' },
    attributes: ['id', 'full_name', 'username', 'email', 'role', 'created_at']
  });
  return kasir ? kasir.get({ plain: true }) : null;
}

async function createKasir({ full_name, username, email, password }) {
  const existing = await User.findOne({
    where: { [Op.or]: [{ username }, { email }] }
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
    role: 'KASIR'
  });

  return {
    id: created.id,
    full_name: created.full_name,
    username: created.username,
    email: created.email,
    role: created.role
  };
}

async function updateKasir(id, { full_name, email, password }) {
  const kasir = await User.findOne({ where: { id, role: 'KASIR' } });
  if (!kasir) {
    const err = new Error('Akun kasir tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  const updates = {};
  if (full_name !== undefined) updates.full_name = full_name;
  if (email !== undefined) {
    const dup = await User.findOne({
      where: { email, id: { [Op.ne]: id } }
    });
    if (dup) {
      const err = new Error('Email sudah digunakan akun lain');
      err.statusCode = 409;
      throw err;
    }
    updates.email = email;
  }
  if (password !== undefined) {
    updates.password_hash = bcrypt.hashSync(password, 10);
  }

  if (Object.keys(updates).length > 0) {
    await kasir.update(updates);
  }
  return getKasirById(id);
}

async function deleteKasir(id, pemilikId) {
  if (parseInt(id, 10) === parseInt(pemilikId, 10)) {
    const err = new Error('Tidak boleh menghapus akun PEMILIK sendiri');
    err.statusCode = 400;
    throw err;
  }

  const kasir = await getKasirById(id);
  if (!kasir) {
    const err = new Error('Akun kasir tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  const trans = await StockTransaction.findOne({ where: { user_id: id } });
  if (trans) {
    const err = new Error('Akun kasir memiliki riwayat transaksi dan tidak dapat dihapus');
    err.statusCode = 409;
    throw err;
  }

  await User.destroy({ where: { id } });
  return { id, message: 'Akun kasir berhasil dihapus' };
}

module.exports = { listKasir, getKasirById, createKasir, updateKasir, deleteKasir };

const { Op } = require('sequelize');
const { Category, Product } = require('../models');

async function listCategories(search = '') {
  const where = {};
  if (search) {
    where.name = { [Op.iLike]: `%${search}%` };
  }
  const rows = await Category.findAll({ where, order: [['name', 'ASC']] });
  return rows.map((r) => r.get({ plain: true }));
}

async function getCategoryById(id) {
  const cat = await Category.findByPk(id);
  return cat ? cat.get({ plain: true }) : null;
}

async function createCategory({ name, description }) {
  const existing = await Category.findOne({ where: { name } });
  if (existing) {
    const err = new Error('Nama kategori sudah terdaftar');
    err.statusCode = 409;
    throw err;
  }
  const created = await Category.create({
    name,
    description: description || null
  });
  return { id: created.id, name: created.name, description: created.description };
}

async function updateCategory(id, { name, description }) {
  const cat = await Category.findByPk(id);
  if (!cat) {
    const err = new Error('Kategori tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  if (name !== undefined && name !== cat.name) {
    const dup = await Category.findOne({
      where: { name, id: { [Op.ne]: id } }
    });
    if (dup) {
      const err = new Error('Nama kategori sudah digunakan');
      err.statusCode = 409;
      throw err;
    }
  }

  await cat.update({
    name: name !== undefined ? name : cat.name,
    description: description !== undefined ? description : cat.description
  });
  return getCategoryById(id);
}

async function deleteCategory(id) {
  const cat = await getCategoryById(id);
  if (!cat) {
    const err = new Error('Kategori tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  const prod = await Product.findOne({ where: { category_id: id } });
  if (prod) {
    const err = new Error('Kategori masih digunakan oleh barang');
    err.statusCode = 409;
    throw err;
  }

  await Category.destroy({ where: { id } });
  return { id, message: 'Kategori berhasil dihapus' };
}

module.exports = { listCategories, getCategoryById, createCategory, updateCategory, deleteCategory };

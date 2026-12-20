const { Op } = require('sequelize');
const { Supplier, Product, StockTransaction } = require('../models');

async function listSuppliers(search = '') {
  const where = {};
  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { phone_number: { [Op.iLike]: `%${search}%` } }
    ];
  }
  const rows = await Supplier.findAll({ where, order: [['name', 'ASC']] });
  return rows.map((r) => r.get({ plain: true }));
}

async function getSupplierById(id) {
  const sup = await Supplier.findByPk(id);
  return sup ? sup.get({ plain: true }) : null;
}

async function createSupplier({ name, phone_number, address, notes }) {
  const created = await Supplier.create({
    name,
    phone_number,
    address: address || null,
    notes: notes || null
  });
  return created.get({ plain: true });
}

async function updateSupplier(id, { name, phone_number, address, notes }) {
  const sup = await Supplier.findByPk(id);
  if (!sup) {
    const err = new Error('Supplier tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }
  await sup.update({
    name: name !== undefined ? name : sup.name,
    phone_number: phone_number !== undefined ? phone_number : sup.phone_number,
    address: address !== undefined ? address : sup.address,
    notes: notes !== undefined ? notes : sup.notes
  });
  return getSupplierById(id);
}

async function deleteSupplier(id) {
  const sup = await getSupplierById(id);
  if (!sup) {
    const err = new Error('Supplier tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  const prod = await Product.findOne({ where: { supplier_id: id } });
  if (prod) {
    const err = new Error('Supplier masih terkait dengan barang');
    err.statusCode = 409;
    throw err;
  }

  const trans = await StockTransaction.findOne({ where: { supplier_id: id } });
  if (trans) {
    const err = new Error('Supplier masih terkait dengan transaksi');
    err.statusCode = 409;
    throw err;
  }

  await Supplier.destroy({ where: { id } });
  return { id, message: 'Supplier berhasil dihapus' };
}

module.exports = { listSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier };

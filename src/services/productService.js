const { Op, Sequelize } = require('sequelize');
const { Product, Category, Supplier, StockTransaction } = require('../models');

function formatProductRow(p) {
  const plain = p.get ? p.get({ plain: true }) : p;
  const category_name = plain.category ? plain.category.name : (plain.category_name || null);
  const supplier_name = plain.supplier ? plain.supplier.name : (plain.supplier_name || null);
  delete plain.category;
  delete plain.supplier;
  return {
    ...plain,
    category_name,
    supplier_name,
    stok_menipis: plain.stock_qty <= plain.min_stock
  };
}

async function listProducts({ search = '', category_id = '', supplier_id = '', page = '', limit = '' } = {}) {
  const where = {};
  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { sku_code: { [Op.iLike]: `%${search}%` } }
    ];
  }
  if (category_id) where.category_id = category_id;
  if (supplier_id) where.supplier_id = supplier_id;

  const queryOptions = {
    where,
    include: [
      { model: Category, as: 'category', attributes: ['name'], required: false },
      { model: Supplier, as: 'supplier', attributes: ['name'], required: false }
    ],
    order: [['name', 'ASC']]
  };

  if (limit) {
    const limitNum = Math.max(1, parseInt(limit, 10) || 50);
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    queryOptions.limit = limitNum;
    queryOptions.offset = (pageNum - 1) * limitNum;
  }

  const rows = await Product.findAll(queryOptions);
  return rows.map(formatProductRow);
}

async function getProductById(id) {
  const prod = await Product.findByPk(id, {
    include: [
      { model: Category, as: 'category', attributes: ['name'], required: false },
      { model: Supplier, as: 'supplier', attributes: ['name'], required: false }
    ]
  });
  return prod ? formatProductRow(prod) : null;
}

async function createProduct({
  category_id, supplier_id, sku_code, name, unit,
  buy_price, sell_price, stock_qty, min_stock
}) {
  const existing = await Product.findOne({ where: { sku_code } });
  if (existing) {
    const err = new Error('Kode SKU sudah terdaftar');
    err.statusCode = 409;
    throw err;
  }

  const created = await Product.create({
    category_id,
    supplier_id: supplier_id || null,
    sku_code,
    name,
    unit: unit || 'pcs',
    buy_price: parseFloat(buy_price),
    sell_price: parseFloat(sell_price),
    stock_qty: parseInt(stock_qty, 10),
    min_stock: parseInt(min_stock, 10)
  });

  const result = await getProductById(created.id);
  if (parseFloat(sell_price) < parseFloat(buy_price)) {
    result.warning = 'Harga jual lebih rendah daripada harga beli';
  }
  return result;
}

async function updateProduct(id, data) {
  const prod = await Product.findByPk(id);
  if (!prod) {
    const err = new Error('Barang tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  if (data.sku_code && data.sku_code !== prod.sku_code) {
    const dup = await Product.findOne({
      where: { sku_code: data.sku_code, id: { [Op.ne]: id } }
    });
    if (dup) {
      const err = new Error('Kode SKU sudah digunakan barang lain');
      err.statusCode = 409;
      throw err;
    }
  }

  const updatable = ['category_id', 'supplier_id', 'sku_code', 'name', 'unit', 'buy_price', 'sell_price', 'stock_qty', 'min_stock'];
  const updates = {};
  updatable.forEach((key) => {
    if (data[key] !== undefined) {
      updates[key] = key === 'supplier_id' && data[key] === '' ? null : data[key];
    }
  });

  if (Object.keys(updates).length === 0) {
    return getProductById(id);
  }

  updates.updated_at = new Date();
  await prod.update(updates);

  const updated = await getProductById(id);
  if (parseFloat(updated.sell_price) < parseFloat(updated.buy_price)) {
    updated.warning = 'Harga jual lebih rendah daripada harga beli';
  }
  return updated;
}

async function deleteProduct(id) {
  const prod = await getProductById(id);
  if (!prod) {
    const err = new Error('Barang tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  const trans = await StockTransaction.findOne({ where: { product_id: id } });
  if (trans) {
    const err = new Error('Barang memiliki riwayat transaksi dan tidak dapat dihapus');
    err.statusCode = 409;
    throw err;
  }

  await Product.destroy({ where: { id } });
  return { id, message: 'Barang berhasil dihapus' };
}

async function getLowStockProducts() {
  const rows = await Product.findAll({
    where: Sequelize.where(
      Sequelize.col('Product.stock_qty'),
      { [Op.lte]: Sequelize.col('Product.min_stock') }
    ),
    include: [
      { model: Category, as: 'category', attributes: ['name'], required: false },
      { model: Supplier, as: 'supplier', attributes: ['name'], required: false }
    ],
    order: [['name', 'ASC']]
  });
  return rows.map(formatProductRow);
}

module.exports = {
  listProducts, getProductById, createProduct, updateProduct, deleteProduct, getLowStockProducts
};

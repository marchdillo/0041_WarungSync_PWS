const { Op, Sequelize } = require('sequelize');
const { sequelize, StockTransaction, Product, User } = require('../models');

async function createTransaction({ product_id, quantity, transaction_type, supplier_id, unit_price, notes }, userId, userRole) {
  const createdId = await sequelize.transaction(async (t) => {
    const product = await Product.findByPk(product_id, {
      transaction: t,
      lock: t.LOCK.UPDATE
    });
    if (!product) {
      const err = new Error('Barang tidak ditemukan');
      err.statusCode = 404;
      throw err;
    }

    const qty = parseInt(quantity, 10);
    let transactionType;
    let effectiveSupplierId = null;
    let unitPrice;
    let newStock;

    if (userRole === 'KASIR') {
      if (transaction_type === 'IN' || supplier_id) {
        const err = new Error('KASIR tidak boleh mencatat transaksi masuk (IN)');
        err.statusCode = 403;
        throw err;
      }
      transactionType = 'OUT';
      unitPrice = parseFloat(product.sell_price);
      if (product.stock_qty < qty) {
        const err = new Error(`Stok tidak mencukupi (tersisa ${product.stock_qty})`);
        err.statusCode = 400;
        throw err;
      }
      newStock = product.stock_qty - qty;
    } else {
      transactionType = transaction_type || (supplier_id ? 'IN' : 'OUT');
      if (transactionType === 'IN') {
        effectiveSupplierId = supplier_id || product.supplier_id || null;
        unitPrice = (unit_price !== undefined && unit_price !== '')
          ? parseFloat(unit_price)
          : parseFloat(product.buy_price);
        newStock = product.stock_qty + qty;
      } else {
        unitPrice = parseFloat(product.sell_price);
        if (product.stock_qty < qty) {
          const err = new Error(`Stok tidak mencukupi (tersisa ${product.stock_qty})`);
          err.statusCode = 400;
          throw err;
        }
        newStock = product.stock_qty - qty;
      }
    }

    const totalPrice = qty * unitPrice;

    const trans = await StockTransaction.create({
      product_id,
      user_id: userId,
      supplier_id: effectiveSupplierId,
      transaction_type: transactionType,
      quantity: qty,
      unit_price: unitPrice,
      total_price: totalPrice,
      notes: notes || null
    }, { transaction: t });

    await product.update({
      stock_qty: newStock,
      updated_at: new Date()
    }, { transaction: t });

    return trans.id;
  });

  const row = await StockTransaction.findByPk(createdId, {
    include: [
      { model: Product, as: 'product', attributes: ['name', 'stock_qty', 'min_stock'], required: false },
      { model: User, as: 'user', attributes: ['full_name'], required: false }
    ]
  });

  const plain = row.get({ plain: true });
  const product_name = plain.product ? plain.product.name : null;
  const new_stock = plain.product ? plain.product.stock_qty : null;
  const min_stock = plain.product ? plain.product.min_stock : null;
  const pencatat = plain.user ? plain.user.full_name : null;
  delete plain.product;
  delete plain.user;

  return {
    ...plain,
    product_name,
    new_stock,
    min_stock,
    stok_menipis: new_stock !== null && min_stock !== null ? new_stock <= min_stock : false,
    pencatat
  };
}

async function listTransactions({ search = '', transaction_type = '', start_date = '', end_date = '', user_id = '', page = '', limit = '' } = {}, userId, userRole) {
  const where = {};
  if (userRole === 'KASIR') {
    where.user_id = userId;
  } else if (user_id) {
    where.user_id = user_id;
  }
  if (transaction_type) {
    where.transaction_type = transaction_type;
  }

  const dateFilters = [];
  if (start_date) {
    dateFilters.push(Sequelize.where(Sequelize.fn('DATE', Sequelize.col('StockTransaction.transaction_date')), '>=', start_date));
  }
  if (end_date) {
    dateFilters.push(Sequelize.where(Sequelize.fn('DATE', Sequelize.col('StockTransaction.transaction_date')), '<=', end_date));
  }
  if (dateFilters.length > 0) {
    where[Op.and] = dateFilters;
  }

  const productInclude = {
    model: Product,
    as: 'product',
    attributes: ['name', 'sku_code'],
    required: Boolean(search)
  };
  if (search) {
    productInclude.where = {
      [Op.or]: [
        { name: { [Op.iLike]: `%${search}%` } },
        { sku_code: { [Op.iLike]: `%${search}%` } }
      ]
    };
  }

  const queryOptions = {
    where,
    include: [
      productInclude,
      { model: User, as: 'user', attributes: ['full_name', 'role'], required: false }
    ],
    order: [['transaction_date', 'DESC']]
  };

  if (limit) {
    const limitNum = Math.max(1, parseInt(limit, 10) || 50);
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    queryOptions.limit = limitNum;
    queryOptions.offset = (pageNum - 1) * limitNum;
  }

  const rows = await StockTransaction.findAll(queryOptions);
  return rows.map((r) => {
    const plain = r.get({ plain: true });
    const product_name = plain.product ? plain.product.name : null;
    const sku_code = plain.product ? plain.product.sku_code : null;
    const pencatat = plain.user ? plain.user.full_name : null;
    const pencatat_role = plain.user ? plain.user.role : null;
    delete plain.product;
    delete plain.user;
    return { ...plain, product_name, sku_code, pencatat, pencatat_role };
  });
}

async function getTransactionById(id, userId, userRole) {
  const where = { id };
  if (userRole === 'KASIR') {
    where.user_id = userId;
  }
  const row = await StockTransaction.findOne({
    where,
    include: [
      { model: Product, as: 'product', attributes: ['name', 'sku_code'], required: false },
      { model: User, as: 'user', attributes: ['full_name'], required: false }
    ]
  });
  if (!row) return null;
  const plain = row.get({ plain: true });
  const product_name = plain.product ? plain.product.name : null;
  const sku_code = plain.product ? plain.product.sku_code : null;
  const pencatat = plain.user ? plain.user.full_name : null;
  delete plain.product;
  delete plain.user;
  return { ...plain, product_name, sku_code, pencatat };
}

async function updateTransactionNotes(id, notes, userId) {
  const trans = await StockTransaction.findByPk(id);
  if (!trans) {
    const err = new Error('Transaksi tidak ditemukan atau tidak boleh diubah');
    err.statusCode = 404;
    throw err;
  }
  await trans.update({ notes });
  return { id, notes, message: 'Catatan transaksi berhasil diubah' };
}

async function cancelTransaction(id) {
  await sequelize.transaction(async (t) => {
    const trans = await StockTransaction.findByPk(id, {
      transaction: t,
      lock: t.LOCK.UPDATE
    });
    if (!trans) {
      const err = new Error('Transaksi tidak ditemukan');
      err.statusCode = 404;
      throw err;
    }

    const product = await Product.findByPk(trans.product_id, {
      transaction: t,
      lock: t.LOCK.UPDATE
    });
    if (!product) {
      const err = new Error('Barang terkait transaksi tidak ditemukan');
      err.statusCode = 404;
      throw err;
    }

    let newStock;
    if (trans.transaction_type === 'OUT') {
      newStock = product.stock_qty + trans.quantity;
    } else {
      newStock = product.stock_qty - trans.quantity;
      if (newStock < 0) {
        const err = new Error('Pembatalan ditolak: akan membuat stok menjadi negatif');
        err.statusCode = 400;
        throw err;
      }
    }

    await trans.destroy({ transaction: t });
    await product.update({ stock_qty: newStock, updated_at: new Date() }, { transaction: t });
  });

  return { id, message: 'Transaksi berhasil dibatalkan dan stok dikembalikan' };
}

module.exports = {
  createTransaction, listTransactions, getTransactionById,
  updateTransactionNotes, cancelTransaction
};

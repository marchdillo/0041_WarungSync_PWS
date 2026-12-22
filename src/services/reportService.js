const { Op, Sequelize } = require('sequelize');
const { Product, Category, Supplier, StockTransaction, User } = require('../models');
const { toCsv, toPdfBuffer, generateFileName } = require('../utils/export');

async function getStockReport() {
  const rows = await Product.findAll({
    include: [
      { model: Category, as: 'category', attributes: ['name'], required: false },
      { model: Supplier, as: 'supplier', attributes: ['name'], required: false }
    ],
    order: [['name', 'ASC']]
  });

  return rows.map((r) => {
    const p = r.get({ plain: true });
    return {
      sku_code: p.sku_code,
      produk: p.name,
      kategori: p.category ? p.category.name : null,
      supplier: p.supplier ? p.supplier.name : null,
      unit: p.unit,
      stok: p.stock_qty,
      stok_minimum: p.min_stock,
      harga_beli: p.buy_price,
      harga_jual: p.sell_price,
      stok_menipis: p.stock_qty <= p.min_stock ? 1 : 0
    };
  });
}

async function getTransactionReport({ start_date = '', end_date = '', transaction_type = '' } = {}) {
  const where = {};
  if (transaction_type) where.transaction_type = transaction_type;

  const dateFilters = [];
  if (start_date) {
    dateFilters.push(Sequelize.where(Sequelize.fn('DATE', Sequelize.col('StockTransaction.transaction_date')), '>=', start_date));
  }
  if (end_date) {
    dateFilters.push(Sequelize.where(Sequelize.fn('DATE', Sequelize.col('StockTransaction.transaction_date')), '<=', end_date));
  }
  if (dateFilters.length > 0) where[Op.and] = dateFilters;

  const rows = await StockTransaction.findAll({
    where,
    include: [
      { model: Product, as: 'product', attributes: ['name', 'sku_code'], required: false },
      { model: User, as: 'user', attributes: ['full_name'], required: false }
    ],
    order: [['transaction_date', 'DESC']]
  });

  return rows.map((r) => {
    const st = r.get({ plain: true });
    return {
      transaction_date: st.transaction_date,
      transaction_type: st.transaction_type,
      produk: st.product ? st.product.name : null,
      sku_code: st.product ? st.product.sku_code : null,
      quantity: st.quantity,
      harga_satuan: st.unit_price,
      total: st.total_price,
      pencatat: st.user ? st.user.full_name : null,
      notes: st.notes
    };
  });
}

async function exportStockCsv() {
  const data = await getStockReport();
  if (!data || data.length === 0) {
    const err = new Error('Tidak ada data untuk diekspor');
    err.statusCode = 400;
    throw err;
  }
  const columns = ['sku_code', 'produk', 'kategori', 'supplier', 'unit', 'stok', 'stok_minimum', 'harga_beli', 'harga_jual', 'stok_menipis'];
  const csv = toCsv(data, columns);
  return { fileName: generateFileName('stok', 'csv'), content: csv, mimeType: 'text/csv' };
}

async function exportTransactionCsv({ start_date = '', end_date = '', transaction_type = '' } = {}) {
  const data = await getTransactionReport({ start_date, end_date, transaction_type });
  if (!data || data.length === 0) {
    const err = new Error('Tidak ada data untuk diekspor');
    err.statusCode = 400;
    throw err;
  }
  const columns = ['transaction_date', 'transaction_type', 'produk', 'sku_code', 'quantity', 'harga_satuan', 'total', 'pencatat', 'notes'];
  const csv = toCsv(data, columns);
  return { fileName: generateFileName('transaksi', 'csv'), content: csv, mimeType: 'text/csv' };
}

async function exportStockPdf() {
  const data = await getStockReport();
  if (!data || data.length === 0) {
    const err = new Error('Tidak ada data untuk diekspor');
    err.statusCode = 400;
    throw err;
  }
  const columns = ['sku_code', 'produk', 'kategori', 'supplier', 'unit', 'stok', 'stok_minimum', 'harga_beli', 'harga_jual'];
  const pdfBuffer = await toPdfBuffer('Laporan Stok Barang', columns, data);
  return { fileName: generateFileName('stok', 'pdf'), content: pdfBuffer, mimeType: 'application/pdf', isBuffer: true };
}

async function exportTransactionPdf({ start_date = '', end_date = '', transaction_type = '' } = {}) {
  const data = await getTransactionReport({ start_date, end_date, transaction_type });
  if (!data || data.length === 0) {
    const err = new Error('Tidak ada data untuk diekspor');
    err.statusCode = 400;
    throw err;
  }
  const columns = ['transaction_date', 'transaction_type', 'produk', 'sku_code', 'quantity', 'harga_satuan', 'total', 'pencatat'];
  const pdfBuffer = await toPdfBuffer('Laporan Transaksi', columns, data);
  return { fileName: generateFileName('transaksi', 'pdf'), content: pdfBuffer, mimeType: 'application/pdf', isBuffer: true };
}

module.exports = {
  getStockReport, getTransactionReport,
  exportStockCsv, exportTransactionCsv, exportStockPdf, exportTransactionPdf
};

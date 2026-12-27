const { GoogleGenAI } = require('@google/genai');
const { Op, Sequelize } = require('sequelize');
const { Product, Category, Supplier, StockTransaction } = require('../models');

/**
 * Ambil ringkasan data terkini dari PostgreSQL untuk konteks Chatbot.
 */
async function getDatabaseSnapshot(queryText = '') {
  const [totalProducts, totalCategories, totalSuppliers, totalTransactions] = await Promise.all([
    Product.count(),
    Category.count(),
    Supplier.count(),
    StockTransaction.count()
  ]);

  const lowStockRows = await Product.findAll({
    where: Sequelize.where(
      Sequelize.col('Product.stock_qty'),
      { [Op.lte]: Sequelize.col('Product.min_stock') }
    ),
    include: [
      { model: Category, as: 'category', attributes: ['name'], required: false },
      { model: Supplier, as: 'supplier', attributes: ['name', 'phone_number'], required: false }
    ],
    order: [['stock_qty', 'ASC']],
    limit: 15
  });

  const categories = await Category.findAll({
    attributes: ['id', 'name', 'description'],
    order: [['name', 'ASC']],
    limit: 20
  });

  const suppliers = await Supplier.findAll({
    attributes: ['id', 'name', 'phone_number', 'address'],
    order: [['name', 'ASC']],
    limit: 20
  });

  // Cari produk yang relevan dengan kata kunci pertanyaan (jika ada)
  const keywords = String(queryText)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  let matchedProducts = [];
  if (keywords.length > 0) {
    const orConditions = keywords.slice(0, 5).flatMap((kw) => ([
      { name: { [Op.iLike]: `%${kw}%` } },
      { sku_code: { [Op.iLike]: `%${kw}%` } }
    ]));
    matchedProducts = await Product.findAll({
      where: { [Op.or]: orConditions },
      include: [
        { model: Category, as: 'category', attributes: ['name'], required: false },
        { model: Supplier, as: 'supplier', attributes: ['name'], required: false }
      ],
      limit: 10
    });
  }

  const recentTransactions = await StockTransaction.findAll({
    include: [{ model: Product, as: 'product', attributes: ['name', 'sku_code'], required: false }],
    order: [['transaction_date', 'DESC']],
    limit: 10
  });

  const [inCount, outCount] = await Promise.all([
    StockTransaction.count({ where: { transaction_type: 'IN' } }),
    StockTransaction.count({ where: { transaction_type: 'OUT' } })
  ]);

  return {
    counts: {
      products: totalProducts,
      categories: totalCategories,
      suppliers: totalSuppliers,
      transactions: totalTransactions,
      low_stock: lowStockRows.length,
      transactions_in: inCount,
      transactions_out: outCount
    },
    low_stock_products: lowStockRows.map((p) => ({
      sku_code: p.sku_code,
      name: p.name,
      unit: p.unit,
      stock_qty: p.stock_qty,
      min_stock: p.min_stock,
      buy_price: Number(p.buy_price),
      sell_price: Number(p.sell_price),
      category: p.category ? p.category.name : null,
      supplier: p.supplier ? p.supplier.name : null,
      supplier_phone: p.supplier ? p.supplier.phone_number : null,
      recommended_restock: Math.max((p.min_stock * 2) - p.stock_qty, 5)
    })),
    matched_products: matchedProducts.map((p) => ({
      sku_code: p.sku_code,
      name: p.name,
      unit: p.unit,
      stock_qty: p.stock_qty,
      min_stock: p.min_stock,
      buy_price: Number(p.buy_price),
      sell_price: Number(p.sell_price),
      category: p.category ? p.category.name : null,
      supplier: p.supplier ? p.supplier.name : null
    })),
    categories: categories.map((c) => ({ name: c.name, description: c.description })),
    suppliers: suppliers.map((s) => ({ name: s.name, phone_number: s.phone_number, address: s.address })),
    recent_transactions: recentTransactions.map((t) => ({
      type: t.transaction_type,
      product: t.product ? t.product.name : null,
      sku: t.product ? t.product.sku_code : null,
      quantity: t.quantity,
      total_price: Number(t.total_price),
      date: t.transaction_date
    }))
  };
}

/**
 * Fallback jawaban berbasis data PostgreSQL apabila API key Gemini tidak tersedia atau gagal diakses.
 */
function buildFallbackReply(message, snapshot) {
  const q = message.toLowerCase();

  if (q.includes('menipis') || q.includes('restock') || q.includes('habis') || q.includes('stok')) {
    if (snapshot.low_stock_products.length === 0) {
      return `Semua produk (${snapshot.counts.products} item) saat ini berada di atas batas stok minimum. Belum ada produk yang perlu segera di-restock.`;
    }
    const lines = snapshot.low_stock_products.map((p, idx) =>
      `${idx + 1}. **${p.name}** (${p.sku_code}) — Stok: ${p.stock_qty} ${p.unit} (Min: ${p.min_stock}) | Rekomendasi restock: +${p.recommended_restock} ${p.unit}${p.supplier ? ` via ${p.supplier}` : ''}`
    );
    return `Terdapat **${snapshot.low_stock_products.length} produk** dengan stok menipis:\n\n${lines.join('\n')}`;
  }

  if (q.includes('kategori')) {
    if (snapshot.categories.length === 0) return 'Belum ada data kategori di database.';
    return `Daftar kategori (${snapshot.counts.categories}):\n` +
      snapshot.categories.map((c, i) => `${i + 1}. **${c.name}**${c.description ? ` — ${c.description}` : ''}`).join('\n');
  }

  if (q.includes('supplier') || q.includes('pemasok')) {
    if (snapshot.suppliers.length === 0) return 'Belum ada data supplier di database.';
    return `Daftar supplier (${snapshot.counts.suppliers}):\n` +
      snapshot.suppliers.map((s, i) => `${i + 1}. **${s.name}** (${s.phone_number})${s.address ? ` — ${s.address}` : ''}`).join('\n');
  }

  if (q.includes('transaksi') || q.includes('masuk') || q.includes('keluar')) {
    const recent = snapshot.recent_transactions.slice(0, 5).map((t, i) =>
      `${i + 1}. [${t.type}] **${t.product || '-'}** x${t.quantity} (Rp ${t.total_price.toLocaleString('id-ID')})`
    ).join('\n');
    return `Ringkasan transaksi: **${snapshot.counts.transactions} total** (${snapshot.counts.transactions_in} masuk/IN, ${snapshot.counts.transactions_out} keluar/OUT).\n\nTransaksi terbaru:\n${recent || 'Belum ada transaksi.'}`;
  }

  if (snapshot.matched_products.length > 0) {
    const items = snapshot.matched_products.map((p, i) =>
      `${i + 1}. **${p.name}** (${p.sku_code}) — Stok: ${p.stock_qty} ${p.unit}, Harga Jual: Rp ${p.sell_price.toLocaleString('id-ID')}`
    ).join('\n');
    return `Hasil pencarian produk terkait:\n\n${items}`;
  }

  return `Ringkasan WarungSync saat ini:\n- Total Produk: **${snapshot.counts.products}** (${snapshot.counts.low_stock} stok menipis)\n- Total Kategori: **${snapshot.counts.categories}**\n- Total Supplier: **${snapshot.counts.suppliers}**\n- Total Transaksi: **${snapshot.counts.transactions}** (${snapshot.counts.transactions_in} IN, ${snapshot.counts.transactions_out} OUT)\n\nSilakan tanyakan detail stok menipis, pencarian produk, daftar supplier, atau ringkasan transaksi.`;
}

async function askChatbot({ message, history = [] }) {
  const snapshot = await getDatabaseSnapshot(message);
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  if (!apiKey) {
    return {
      reply: buildFallbackReply(message, snapshot),
      provider: 'fallback',
      model: null,
      api_status: 'GEMINI_API_KEY belum dikonfigurasi, menggunakan ringkasan database langsung',
      context_snapshot: snapshot.counts
    };
  }

  const systemInstruction = [
    'Anda adalah Asisten AI WarungSync untuk manajemen stok, supplier, dan transaksi UMKM warung/toko.',
    'Jawablah dalam bahasa Indonesia yang jelas, ringkas, ramah, dan berbasis data nyata berikut.',
    'Jika data tidak ada di snapshot, katakan dengan jujur bahwa data belum tersedia.',
    'Data database PostgreSQL WarungSync saat ini (JSON):',
    JSON.stringify(snapshot)
  ].join('\n\n');

  const recentHistoryText = Array.isArray(history) && history.length > 0
    ? 'Riwayat percakapan terakhir:\n' +
      history.slice(-6).map((h) => `${h.role === 'user' ? 'Pengguna' : 'Asisten'}: ${h.content}`).join('\n') +
      '\n\nPertanyaan terbaru:\n'
    : '';

  try {
    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: modelName,
      input: `${recentHistoryText}${message}`,
      system_instruction: systemInstruction,
      store: false
    });

    const replyText = interaction && interaction.output_text
      ? interaction.output_text.trim()
      : buildFallbackReply(message, snapshot);

    return {
      reply: replyText,
      provider: 'gemini',
      model: modelName,
      api_status: 'connected',
      context_snapshot: snapshot.counts
    };
  } catch (err) {
    console.error('[CHATBOT] Gemini API error:', err.message);
    return {
      reply: buildFallbackReply(message, snapshot),
      provider: 'fallback',
      model: modelName,
      api_status: `Gemini API fallback (${err.message})`,
      context_snapshot: snapshot.counts
    };
  }
}

module.exports = { getDatabaseSnapshot, askChatbot };

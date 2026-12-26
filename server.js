require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { sequelize, connectDatabase } = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

const swaggerRoutes = require('./src/docs/swagger');
const chatbotPageRoutes = require('./src/docs/chatbotPage');

const authRoutes = require('./src/routes/auth');
const userRoutes = require('./src/routes/users');
const categoryRoutes = require('./src/routes/categories');
const supplierRoutes = require('./src/routes/suppliers');
const productRoutes = require('./src/routes/products');
const transactionRoutes = require('./src/routes/transactions');
const reportRoutes = require('./src/routes/reports');
const chatbotRoutes = require('./src/routes/chatbot');

const app = express();
const PORT = process.env.PORT || 3000;

// Security headers (izinkan CDN Swagger UI dan halaman UI Chatbot)
app.use(helmet({ contentSecurityPolicy: false }));

// CORS: izinkan origin terdaftar, localhost, dan deployment Vercel
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim())
  : ['http://localhost:3000', 'http://10.0.2.2:3000', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(new Error('Dilarang oleh kebijakan CORS'), false);
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root info & navigasi cepat
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'WarungSync PWS REST API berjalan',
    data: {
      docs: '/api-docs',
      openapi: '/openapi.json',
      chatbot_ui: '/chatbot',
      health: '/api/health'
    }
  });
});

// Dokumentasi Swagger & Halaman UI Chatbot dapat diakses tanpa login/DB blocking
app.use(swaggerRoutes);
app.use(chatbotPageRoutes);

// Lazy database initialization (ramah serverless Vercel)
let databaseReady = false;
let databasePromise = null;

app.use(async (req, res, next) => {
  try {
    if (!databaseReady) {
      if (!databasePromise) {
        databasePromise = connectDatabase();
      }
      await databasePromise;
      databaseReady = true;
    }
    next();
  } catch (error) {
    console.error('[DB] Database initialization failed:', error.message);
    databasePromise = null;
    return res.status(500).json({
      success: false,
      message: 'Koneksi database gagal diinisialisasi',
      data: null
    });
  }
});

// Rate limiting untuk endpoint auth (login/register)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan login/register, coba lagi dalam 15 menit',
    data: null
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({
      success: true,
      message: 'Server berjalan dan database terhubung',
      data: { status: 'ok', database: 'connected', orm: 'sequelize', port: PORT }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server berjalan tetapi database terputus',
      data: { status: 'error', database: 'disconnected', error: err.message }
    });
  }
});

// Route API
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/products', productRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/chatbot', chatbotRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan', data: null });
});

// Global error handler
app.use(errorHandler);

if (require.main === module && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`[SERVER] Berjalan di http://localhost:${PORT}`);
    console.log(`[DOCS]   Swagger UI: http://localhost:${PORT}/api-docs`);
    console.log(`[CHAT]   Chatbot UI: http://localhost:${PORT}/chatbot`);
  });
}

module.exports = app;

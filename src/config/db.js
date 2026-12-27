const { Sequelize } = require('sequelize');
const pg = require('pg');
require('dotenv').config();
const config = require('./config');

const env = process.env.NODE_ENV === 'production' ? 'production' : 'development';
const dbConfig = config[env];

function sanitizePostgresUrl(rawUrl) {
  const cleaned = String(rawUrl || '').trim().replace(/^["']|["']$/g, '');
  try {
    const parsed = new URL(cleaned);
    parsed.searchParams.delete('sslmode');
    return parsed.toString();
  } catch (_) {
    return cleaned;
  }
}

let sequelize;
if (dbConfig.use_env_variable && process.env[dbConfig.use_env_variable]) {
  sequelize = new Sequelize(sanitizePostgresUrl(process.env[dbConfig.use_env_variable]), {
    dialect: dbConfig.dialect,
    dialectModule: pg,
    logging: dbConfig.logging,
    dialectOptions: dbConfig.dialectOptions,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  });
} else if (process.env.POSTGRES_URL) {
  sequelize = new Sequelize(sanitizePostgresUrl(process.env.POSTGRES_URL), {
    dialect: 'postgres',
    dialectModule: pg,
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  });
} else {
  sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    {
      host: dbConfig.host,
      port: dbConfig.port,
      dialect: dbConfig.dialect,
      dialectModule: pg,
      logging: dbConfig.logging,
      dialectOptions: dbConfig.dialectOptions || {},
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    }
  );
}

async function connectDatabase() {
  try {
    await sequelize.authenticate();
    console.log('[DB] Terhubung ke PostgreSQL via Sequelize');
    await sequelize.sync();
    console.log('[DB] Model Sequelize tersinkronisasi');
  } catch (err) {
    console.error('[DB] Gagal terhubung ke database:', err.message);
    throw err;
  }
}

module.exports = { sequelize, connectDatabase };

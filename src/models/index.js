const { Sequelize } = require('sequelize');
const { sequelize } = require('../config/db');

const User = require('./user')(sequelize);
const RefreshToken = require('./refreshToken')(sequelize);
const Category = require('./category')(sequelize);
const Supplier = require('./supplier')(sequelize);
const Product = require('./product')(sequelize);
const StockTransaction = require('./stockTransaction')(sequelize);

// Asosiasi antar model
User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refreshTokens', onDelete: 'CASCADE' });
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Category.hasMany(Product, { foreignKey: 'category_id', as: 'products', onDelete: 'RESTRICT' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

Supplier.hasMany(Product, { foreignKey: 'supplier_id', as: 'products', onDelete: 'SET NULL' });
Product.belongsTo(Supplier, { foreignKey: 'supplier_id', as: 'supplier' });

Product.hasMany(StockTransaction, { foreignKey: 'product_id', as: 'transactions', onDelete: 'RESTRICT' });
StockTransaction.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

User.hasMany(StockTransaction, { foreignKey: 'user_id', as: 'transactions', onDelete: 'RESTRICT' });
StockTransaction.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Supplier.hasMany(StockTransaction, { foreignKey: 'supplier_id', as: 'transactions', onDelete: 'SET NULL' });
StockTransaction.belongsTo(Supplier, { foreignKey: 'supplier_id', as: 'supplier' });

module.exports = {
  Sequelize,
  sequelize,
  User,
  RefreshToken,
  Category,
  Supplier,
  Product,
  StockTransaction
};

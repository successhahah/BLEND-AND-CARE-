const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CustomProduct = sequelize.define('CustomProduct', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Products',
      key: 'id'
    }
  },
  customName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ingredients: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: 'Array of {ingredientId, concentration}'
  },
  totalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  formula: {
    type: DataTypes.TEXT,
    comment: 'Generated formula description'
  },
  preferences: {
    type: DataTypes.JSON,
    defaultValue: {
      scent: '',
      concerns: [],
      intensity: 'medium'
    }
  },
  isPublic: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  rating: {
    type: DataTypes.DECIMAL(3, 2),
    validate: {
      min: 0,
      max: 5
    }
  }
});

module.exports = CustomProduct;

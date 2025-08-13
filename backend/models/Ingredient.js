const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ingredient = sequelize.define('Ingredient', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  benefits: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  category: {
    type: DataTypes.ENUM('cleansing', 'moisturizing', 'anti-aging', 'acne-fighting', 'soothing', 'exfoliating', 'fragrance', 'preservative'),
    allowNull: false
  },
  suitableFor: {
    type: DataTypes.JSON,
    defaultValue: {
      hairTypes: [],
      skinTypes: [],
      concerns: []
    }
  },
  concentration: {
    type: DataTypes.DECIMAL(5, 2),
    validate: {
      min: 0,
      max: 100
    }
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  imageUrl: {
    type: DataTypes.STRING
  }
});

module.exports = Ingredient;

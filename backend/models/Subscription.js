const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Subscription = sequelize.define('Subscription', {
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
  customProductId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'CustomProducts',
      key: 'id'
    }
  },
  frequency: {
    type: DataTypes.ENUM('weekly', 'bi-weekly', 'monthly', 'bi-monthly', 'quarterly'),
    allowNull: false,
    defaultValue: 'monthly'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1
    }
  },
  status: {
    type: DataTypes.ENUM('active', 'paused', 'cancelled'),
    defaultValue: 'active'
  },
  nextDelivery: {
    type: DataTypes.DATE,
    allowNull: false
  },
  totalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  stripeSubscriptionId: {
    type: DataTypes.STRING
  },
  shippingAddress: {
    type: DataTypes.JSON,
    allowNull: false
  }
});

module.exports = Subscription;

const sequelize = require('../config/database');
const User = require('./User');
const Product = require('./Product');
const Ingredient = require('./Ingredient');
const CustomProduct = require('./CustomProduct');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Subscription = require('./Subscription');

// Define associations
User.hasMany(CustomProduct, { foreignKey: 'userId', as: 'customProducts' });
CustomProduct.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Product.hasMany(CustomProduct, { foreignKey: 'productId', as: 'customProducts' });
CustomProduct.belongsTo(Product, { foreignKey: 'productId', as: 'baseProduct' });

User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

CustomProduct.hasMany(OrderItem, { foreignKey: 'customProductId', as: 'orderItems' });
OrderItem.belongsTo(CustomProduct, { foreignKey: 'customProductId', as: 'customProduct' });

User.hasMany(Subscription, { foreignKey: 'userId', as: 'subscriptions' });
Subscription.belongsTo(User, { foreignKey: 'userId', as: 'user' });

CustomProduct.hasMany(Subscription, { foreignKey: 'customProductId', as: 'subscriptions' });
Subscription.belongsTo(CustomProduct, { foreignKey: 'customProductId', as: 'customProduct' });

// Many-to-many relationship between CustomProduct and Ingredient through a junction table
const CustomProductIngredient = sequelize.define('CustomProductIngredient', {
  customProductId: {
    type: sequelize.Sequelize.INTEGER,
    references: {
      model: CustomProduct,
      key: 'id'
    }
  },
  ingredientId: {
    type: sequelize.Sequelize.INTEGER,
    references: {
      model: Ingredient,
      key: 'id'
    }
  },
  concentration: {
    type: sequelize.Sequelize.DECIMAL(5, 2),
    allowNull: false,
    validate: {
      min: 0,
      max: 100
    }
  }
});

CustomProduct.belongsToMany(Ingredient, { 
  through: CustomProductIngredient, 
  foreignKey: 'customProductId',
  as: 'selectedIngredients'
});

Ingredient.belongsToMany(CustomProduct, { 
  through: CustomProductIngredient, 
  foreignKey: 'ingredientId',
  as: 'customProducts'
});

module.exports = {
  sequelize,
  User,
  Product,
  Ingredient,
  CustomProduct,
  Order,
  OrderItem,
  Subscription,
  CustomProductIngredient
};

const { sequelize } = require('../models');

// Load test environment variables
if (process.env.NODE_ENV !== 'test') {
  require('dotenv').config({ path: '.env.test' });

const { sequelize, User, Product, Ingredient, Order, OrderItem } = require('../models');

beforeAll(async () => {
  try {
    await sequelize.authenticate();
    console.log('Test database connected successfully.');
    
    // Sync database with force: true to reset tables
    await sequelize.sync({ force: true });
    console.log('Test database tables synchronized.');
  } catch (error) {
    console.error('Unable to connect to test database:', error);
    process.exit(1);
  }
});

// Clean up between test suites
beforeEach(async () => {
  try {
    // Clean up test data in the correct order (respecting foreign key constraints)
    if (OrderItem) await OrderItem.destroy({ where: {}, force: true });
    if (Order) await Order.destroy({ where: {}, force: true });
    if (Product) await Product.destroy({ where: {}, force: true });
    if (Ingredient) await Ingredient.destroy({ where: {}, force: true });
    if (User) await User.destroy({ where: {}, force: true });
  } catch (error) {
    console.warn('Error during test cleanup:', error.message);
  }
});

afterAll(async () => {
  try {
    // Final cleanup
    if (OrderItem) await OrderItem.destroy({ where: {}, force: true });
    if (Order) await Order.destroy({ where: {}, force: true });
    if (Product) await Product.destroy({ where: {}, force: true });
    if (Ingredient) await Ingredient.destroy({ where: {}, force: true });
    if (User) await User.destroy({ where: {}, force: true });
    
    await sequelize.close();
    console.log('Test database connection closed.');
  } catch (error) {
    console.error('Error closing test database:', error);
  }
});
}

// Setup test database before all tests
beforeAll(async () => {
  // Sync database models for testing (force: true recreates tables)
  await sequelize.sync({ force: true });
  console.log('Test database synchronized');
});

// Clean up after all tests
afterAll(async () => {
  console.log('Closing test database connection');
  await sequelize.close();
});

// Clean up after each test
afterEach(async () => {
  // Clear all tables after each test to ensure test isolation
  const models = Object.values(sequelize.models);
  for (const model of models) {
    await model.destroy({ where: {}, force: true });
  }
});

// Increase timeout for database operations
jest.setTimeout(30000);

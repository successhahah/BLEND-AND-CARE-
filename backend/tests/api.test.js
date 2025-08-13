const request = require('supertest');
const app = require('./app');
const { User, Product, Ingredient } = require('../models');

describe('Blend and Care API Tests', () => {
  // Test 11: Create Custom Product
  describe('POST /api/custom-products', () => {
    let customAuthToken;
    let baseProduct;
    let testIngredient;

    beforeEach(async () => {
      // Create user
      const userData = {
        firstName: 'Custom',
        lastName: 'User',
        email: 'custom@blendandcare.com',
        password: 'password123',
        hairType: 'dry',
        skinType: 'sensitive'
      };
      const userRes = await request(app)
        .post('/api/auth/register')
        .send(userData);
      customAuthToken = userRes.body.token;

      // Create base product
      baseProduct = await Product.create({
        name: 'Custom Shampoo',
        type: 'shampoo',
        description: 'Base for custom shampoo',
        basePrice: 30.00,
        size: 250,
        category: 'hair-care',
        isActive: true
      });

      // Create ingredient
      testIngredient = await Ingredient.create({
        name: 'Aloe Vera',
        description: 'Soothing and moisturizing',
        benefits: ['moisturizing', 'soothing'],
        category: 'moisturizing',
        suitableFor: ['dry', 'sensitive'],
        concentration: 5.0,
        price: 0.50,
        isActive: true
      });
    });

    test('should create a custom product successfully', async () => {
      const customProductData = {
        productId: baseProduct.id,
        customName: 'My Aloe Shampoo',
        ingredients: [
          { ingredientId: testIngredient.id, concentration: 2.0 }
        ],
        preferences: { scent: 'lavender', concerns: ['dryness'], intensity: 'medium' }
      };

      const response = await request(app)
        .post('/api/custom-products')
        .set('Authorization', `Bearer ${customAuthToken}`)
        .send(customProductData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('customName', 'My Aloe Shampoo');
      expect(response.body).toHaveProperty('totalPrice');
      expect(response.body).toHaveProperty('ingredients');
    });

    test('should fail with missing ingredients', async () => {
      const customProductData = {
        productId: baseProduct.id,
        customName: 'No Ingredients',
        ingredients: [],
        preferences: { scent: 'mint' }
      };

      const response = await request(app)
        .post('/api/custom-products')
        .set('Authorization', `Bearer ${customAuthToken}`)
        .send(customProductData)
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });
  let authToken;
  let userId;
  let testUser;

  // Test 1: Health Check
  describe('GET /api/health', () => {
    test('should return API health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('message', 'Blend and Care API is running');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  // Test 2: User Registration
  describe('POST /api/auth/register', () => {
    test('should register a new user successfully', async () => {
      const userData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@blendandcare.com',
        password: 'password123',
        hairType: 'oily',
        skinType: 'combination'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'User created successfully');
      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toHaveProperty('email', userData.email);
      expect(response.body.user).toHaveProperty('firstName', userData.firstName);
      expect(response.body.user).not.toHaveProperty('password');

      // Store for later tests
      authToken = response.body.token;
      userId = response.body.user.id;
      testUser = response.body.user;
    });

    test('should fail with invalid email', async () => {
      const userData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'invalid-email',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Validation failed');
    });
  });

  // Test 3: User Login
  describe('POST /api/auth/login', () => {
    let loginUser;

    beforeEach(async () => {
      // Create a fresh user for login test
      const userData = {
        firstName: 'Login',
        lastName: 'Test',
        email: 'login@blendandcare.com',
        password: 'password123',
        hairType: 'oily',
        skinType: 'combination'
      };

      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      loginUser = registerResponse.body.user;
    });

    test('should login with valid credentials', async () => {
      const loginData = {
        email: loginUser.email,
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Login successful');
      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toHaveProperty('email', loginData.email);
    });

    test('should fail with invalid credentials', async () => {
      const loginData = {
        email: loginUser.email,
        password: 'wrongpassword'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Invalid credentials');
    });
  });

  // Test 4: Get User Profile (Protected Route)
  describe('GET /api/users/profile', () => {
    let profileAuthToken;

    beforeEach(async () => {
      const userData = {
        firstName: 'Profile',
        lastName: 'Test',
        email: 'profile@blendandcare.com',
        password: 'password123',
        hairType: 'oily',
        skinType: 'combination'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      profileAuthToken = response.body.token;
    });

    test('should get user profile with valid token', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${profileAuthToken}`)
        .expect(200);

      expect(response.body.user).toHaveProperty('email');
      expect(response.body.user).toHaveProperty('firstName');
    });

    test('should fail without authentication token', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Access token required');
    });
  });

  // Test 5: Get Products
  describe('GET /api/products', () => {
    beforeEach(async () => {
      // Create test products with correct schema
      await Product.bulkCreate([
        {
          name: 'Custom Shampoo',
          type: 'shampoo',
          description: 'Personalized shampoo for your hair type',
          basePrice: 25.99,
          size: 250,
          category: 'hair-care',
          isActive: true
        },
        {
          name: 'Custom Face Wash',
          type: 'facewash',
          description: 'Gentle face wash for all skin types',
          basePrice: 18.99,
          size: 150,
          category: 'skin-care',
          isActive: true
        }
      ]);
    });

    test('should get all active products', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body).toHaveProperty('products');
      expect(Array.isArray(response.body.products)).toBe(true);
      expect(response.body.products.length).toBeGreaterThan(0);
      expect(response.body.products[0]).toHaveProperty('name');
      expect(response.body.products[0]).toHaveProperty('basePrice');
    });
  });

  // Test 6: Get Ingredients
  describe('GET /api/ingredients', () => {
    beforeEach(async () => {
      // Create test ingredients
      await Ingredient.bulkCreate([
        {
          name: 'Aloe Vera',
          description: 'Soothing and moisturizing natural ingredient',
          benefits: ['moisturizing', 'soothing'],
          category: 'moisturizing',
          suitableFor: ['dry', 'sensitive'],
          concentration: 5.0,
          price: 0.50,
          isActive: true
        },
        {
          name: 'Tea Tree Oil',
          description: 'Natural antibacterial and antifungal agent',
          benefits: ['acne-fighting', 'cleansing'],
          category: 'acne-fighting',
          suitableFor: ['oily', 'acne-prone'],
          concentration: 2.0,
          price: 1.25,
          isActive: true
        }
      ]);
    });

    test('should get all active ingredients', async () => {
      const response = await request(app)
        .get('/api/ingredients')
        .expect(200);

      expect(response.body).toHaveProperty('ingredients');
      expect(Array.isArray(response.body.ingredients)).toBe(true);
      expect(response.body.ingredients.length).toBeGreaterThan(0);
      expect(response.body.ingredients[0]).toHaveProperty('name');
      expect(response.body.ingredients[0]).toHaveProperty('benefits');
    });

    test('should filter ingredients by category', async () => {
      const response = await request(app)
        .get('/api/ingredients?category=moisturizing')
        .expect(200);

      expect(response.body.ingredients).toHaveLength(1);
      expect(response.body.ingredients[0]).toHaveProperty('name', 'Aloe Vera');
    });
  });

  // Test 7: Create COD Order
  describe('POST /api/payment/create-cod-order', () => {
    let testProduct;
    let orderAuthToken;

    beforeEach(async () => {
      // Create authenticated user for orders
      const userData = {
        firstName: 'Order',
        lastName: 'User',
        email: 'order@blendandcare.com',
        password: 'password123'
      };

      const userResponse = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      orderAuthToken = userResponse.body.token;

      // Create test product with correct schema
      testProduct = await Product.create({
        name: 'Test Shampoo',
        type: 'shampoo',
        description: 'Test product for orders',
        basePrice: 20.00,
        size: 250,
        category: 'hair-care',
        isActive: true
      });
    });

    test('should create COD order successfully', async () => {
      const orderData = {
        shippingAddress: {
          firstName: 'Test',
          lastName: 'User',
          address1: '123 Test St',
          city: 'Test City',
          state: 'TS',
          zipCode: '12345',
          country: 'US'
        },
        billingAddress: {
          firstName: 'Test',
          lastName: 'User',
          address1: '123 Test St',
          city: 'Test City',
          state: 'TS',
          zipCode: '12345',
          country: 'US'
        },
        orderItems: [
          {
            productId: testProduct.id,
            name: testProduct.name,
            quantity: 1,
            basePrice: testProduct.basePrice
          }
        ],
        paymentMethod: 'cod',
        totalAmount: 20.00
      };

      const response = await request(app)
        .post('/api/payment/create-cod-order')
        .set('Authorization', `Bearer ${orderAuthToken}`)
        .send(orderData)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'COD order placed successfully');
      expect(response.body.order).toHaveProperty('orderNumber');
      expect(response.body.order).toHaveProperty('paymentMethod', 'cod');
      expect(response.body.order).toHaveProperty('paymentStatus', 'pending');
    });

    test('should fail COD order without authentication', async () => {
      const orderData = {
        shippingAddress: { firstName: 'Test' },
        billingAddress: { firstName: 'Test' },
        orderItems: [],
        paymentMethod: 'cod',
        totalAmount: 20.00
      };

      const response = await request(app)
        .post('/api/payment/create-cod-order')
        .send(orderData)
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Access token required');
    });
  });

  // Test 8: Get User Orders
  describe('GET /api/payment/orders', () => {
    let ordersAuthToken;

    beforeEach(async () => {
      const userData = {
        firstName: 'Orders',
        lastName: 'User',
        email: 'orders@blendandcare.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      ordersAuthToken = response.body.token;
    });

    test('should get user orders', async () => {
      const response = await request(app)
        .get('/api/payment/orders')
        .set('Authorization', `Bearer ${ordersAuthToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('orders');
      expect(Array.isArray(response.body.orders)).toBe(true);
      expect(response.body).toHaveProperty('total');
    });
  });

  // Test 9: Update User Profile
  describe('PUT /api/users/profile', () => {
    let updateAuthToken;

    beforeEach(async () => {
      const userData = {
        firstName: 'Update',
        lastName: 'User',
        email: 'update@blendandcare.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      updateAuthToken = response.body.token;
    });

    test('should update user profile', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
        hairType: 'dry',
        skinType: 'sensitive'
      };

      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${updateAuthToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Profile updated successfully');
      expect(response.body.user).toHaveProperty('firstName', 'Updated');
      expect(response.body.user).toHaveProperty('hairType', 'dry');
    });
  });

  // Test 10: Invalid Route
  describe('GET /api/invalid-route', () => {
    test('should return 404 for invalid routes', async () => {
      const response = await request(app)
        .get('/api/invalid-route')
        .expect(404);

      expect(response.body).toHaveProperty('message', 'Route not found');
    });
  });
});

const express = require('express');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { User, Product, Ingredient, Order, OrderItem, CustomProduct, Subscription } = require('../models');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Admin Dashboard Stats
router.get('/stats', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const [
      totalUsers,
      totalOrders,
      totalProducts,
      totalRevenue,
      activeSubscriptions
    ] = await Promise.all([
      User.count({ where: { role: 'user' } }),
      Order.count(),
      CustomProduct.count(),
      Order.sum('totalAmount', { where: { paymentStatus: 'paid' } }) || 0,
      Subscription.count({ where: { status: 'active' } })
    ]);

    // Recent orders
    const recentOrders = await Order.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']],
      include: [
        { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });

    res.json({
      stats: {
        totalUsers,
        totalOrders,
        totalProducts,
        totalRevenue: parseFloat(totalRevenue),
        activeSubscriptions
      },
      recentOrders
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Manage Users
router.get('/users', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      users,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Toggle user status
router.put('/users/:id/toggle-status', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot modify admin users' });
    }

    await User.update(
      { isActive: !user.isActive },
      { where: { id: req.params.id } }
    );

    res.json({ 
      message: `User ${user.isActive ? 'deactivated' : 'activated'} successfully` 
    });
  } catch (error) {
    console.error('User status toggle error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Manage Products
router.get('/products', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const products = await Product.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.json({ products });
  } catch (error) {
    console.error('Admin products fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create product
router.post('/products', [
  authenticateToken,
  requireAdmin,
  body('name').trim().isLength({ min: 3 }),
  body('type').isIn(['shampoo', 'conditioner', 'facewash', 'moisturizer', 'handwash', 'bodywash', 'serum', 'mask']),
  body('basePrice').isFloat({ min: 0 }),
  body('size').isInt({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const product = await Product.create(req.body);

    res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    console.error('Product creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update product
router.put('/products/:id', [
  authenticateToken,
  requireAdmin,
  body('name').optional().trim().isLength({ min: 3 }),
  body('basePrice').optional().isFloat({ min: 0 }),
  body('size').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await Product.update(req.body, {
      where: { id: req.params.id }
    });

    const updatedProduct = await Product.findByPk(req.params.id);

    res.json({
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    console.error('Product update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete product
router.delete('/products/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await Product.destroy({ where: { id: req.params.id } });

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Product delete error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Manage Ingredients
router.get('/ingredients', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const ingredients = await Ingredient.findAll({
      order: [['name', 'ASC']]
    });

    res.json({ ingredients });
  } catch (error) {
    console.error('Admin ingredients fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create ingredient
router.post('/ingredients', [
  authenticateToken,
  requireAdmin,
  body('name').trim().isLength({ min: 2 }),
  body('description').trim().isLength({ min: 10 }),
  body('category').isIn(['cleansing', 'moisturizing', 'anti-aging', 'acne-fighting', 'soothing', 'exfoliating', 'fragrance', 'preservative']),
  body('price').isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const ingredient = await Ingredient.create(req.body);

    res.status(201).json({
      message: 'Ingredient created successfully',
      ingredient
    });
  } catch (error) {
    console.error('Ingredient creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update ingredient
router.put('/ingredients/:id', [
  authenticateToken,
  requireAdmin,
  body('name').optional().trim().isLength({ min: 2 }),
  body('description').optional().trim().isLength({ min: 10 }),
  body('price').optional().isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const ingredient = await Ingredient.findByPk(req.params.id);
    if (!ingredient) {
      return res.status(404).json({ message: 'Ingredient not found' });
    }

    await Ingredient.update(req.body, {
      where: { id: req.params.id }
    });

    const updatedIngredient = await Ingredient.findByPk(req.params.id);

    res.json({
      message: 'Ingredient updated successfully',
      ingredient: updatedIngredient
    });
  } catch (error) {
    console.error('Ingredient update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete ingredient
router.delete('/ingredients/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const ingredient = await Ingredient.findByPk(req.params.id);

    if (!ingredient) {
      return res.status(404).json({ message: 'Ingredient not found' });
    }

    await Ingredient.destroy({ where: { id: req.params.id } });

    res.json({ message: 'Ingredient deleted successfully' });
  } catch (error) {
    console.error('Ingredient delete error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Manage Orders
router.get('/orders', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { page = 1, limit = 20, status, paymentStatus, search } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};
    if (status) {
      whereClause.status = status;
    }
    if (paymentStatus) {
      whereClause.paymentStatus = paymentStatus;
    }

    // Add search functionality
    if (search) {
      whereClause[Op.or] = [
        { orderNumber: { [Op.like]: `%${search}%` } },
        { '$user.firstName$': { [Op.like]: `%${search}%` } },
        { '$user.lastName$': { [Op.like]: `%${search}%` } },
        { '$user.email$': { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: orders } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: User, 
          as: 'user', 
          attributes: ['id', 'firstName', 'lastName', 'email'] 
        },
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: CustomProduct,
              as: 'customProduct',
              include: [
                { model: Product, as: 'baseProduct' }
              ]
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      orders,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Admin orders fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get individual order details
router.get('/orders/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email']
        },
        {
          model: OrderItem,
          include: [
            { model: Product },
            { model: CustomProduct }
          ]
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Admin order details fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update order status
router.put('/orders/:id/status', [
  authenticateToken,
  requireAdmin,
  body('status').isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
  body('trackingNumber').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { status, trackingNumber } = req.body;

    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    let updateData = { status };
    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }

    await Order.update(updateData, {
      where: { id: req.params.id }
    });

    res.json({ message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Order status update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update shipment status
router.put('/orders/:id/shipment', [
  authenticateToken,
  requireAdmin,
  body('shipmentStatus').isIn(['preparing', 'shipped', 'in_transit', 'delivered']),
  body('trackingNumber').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { shipmentStatus, trackingNumber } = req.body;

    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const updateData = { shipmentStatus };
    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }

    await Order.update(updateData, {
      where: { id: req.params.id }
    });

    res.json({ message: 'Shipment status updated successfully' });
  } catch (error) {
    console.error('Shipment status update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update payment status
router.put('/orders/:id/payment', [
  authenticateToken,
  requireAdmin,
  body('paymentStatus').isIn(['pending', 'paid', 'failed', 'refunded'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { paymentStatus } = req.body;

    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // If payment is being confirmed, also update order status if it's still pending
    let updateData = { paymentStatus };
    if (paymentStatus === 'paid' && order.status === 'pending') {
      updateData.status = 'confirmed';
    }

    await Order.update(updateData, {
      where: { id: req.params.id }
    });

    res.json({ message: 'Payment status updated successfully' });
  } catch (error) {
    console.error('Payment status update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get pending payments dashboard
router.get('/pending-payments', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const pendingPayments = await Order.findAll({
      where: {
        paymentStatus: 'pending'
      },
      include: [
        { 
          model: User, 
          as: 'user', 
          attributes: ['id', 'firstName', 'lastName', 'email'] 
        }
      ],
      order: [['createdAt', 'ASC']], // Oldest first for priority
      limit: parseInt(limit)
    });

    res.json({ orders: pendingPayments });
  } catch (error) {
    console.error('Pending payments fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Bulk payment confirmation
router.put('/orders/bulk-confirm-payment', [
  authenticateToken,
  requireAdmin,
  body('orderIds').isArray({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { orderIds } = req.body;

    // Update all orders to paid status and confirm them
    await Order.update({
      paymentStatus: 'paid',
      status: 'confirmed'
    }, {
      where: {
        id: { [Op.in]: orderIds },
        paymentStatus: 'pending'
      }
    });

    res.json({ 
      message: `Successfully confirmed payment for ${orderIds.length} orders` 
    });
  } catch (error) {
    console.error('Bulk payment confirmation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get dashboard analytics
router.get('/analytics', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    const [
      recentOrders,
      recentRevenue,
      pendingPaymentsCount,
      failedPaymentsCount,
      averageOrderValue,
      topProducts
    ] = await Promise.all([
      Order.count({
        where: {
          createdAt: { [Op.gte]: startDate }
        }
      }),
      Order.sum('totalAmount', {
        where: {
          createdAt: { [Op.gte]: startDate },
          paymentStatus: 'paid'
        }
      }) || 0,
      Order.count({
        where: { paymentStatus: 'pending' }
      }),
      Order.count({
        where: { paymentStatus: 'failed' }
      }),
      Order.findOne({
        attributes: [[sequelize.fn('AVG', sequelize.col('totalAmount')), 'avgValue']],
        where: {
          paymentStatus: 'paid'
        },
        raw: true
      }),
      // Get top custom products
      OrderItem.findAll({
        include: [
          {
            model: CustomProduct,
            as: 'customProduct',
            include: [{ model: Product, as: 'baseProduct' }]
          }
        ],
        attributes: [
          'customProductId',
          [sequelize.fn('COUNT', sequelize.col('OrderItem.id')), 'orderCount'],
          [sequelize.fn('SUM', sequelize.col('OrderItem.quantity')), 'totalQuantity']
        ],
        group: ['customProductId'],
        order: [[sequelize.fn('COUNT', sequelize.col('OrderItem.id')), 'DESC']],
        limit: 5
      })
    ]);

    res.json({
      period: parseInt(period),
      analytics: {
        recentOrders,
        recentRevenue: parseFloat(recentRevenue),
        pendingPaymentsCount,
        failedPaymentsCount,
        averageOrderValue: averageOrderValue ? parseFloat(averageOrderValue.avgValue) : 0,
        topProducts
      }
    });
  } catch (error) {
    console.error('Analytics fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

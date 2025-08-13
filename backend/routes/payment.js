const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { authenticateToken } = require('../middleware/auth');
const { Order, OrderItem, CustomProduct, Product, User } = require('../models');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Create payment intent
router.post('/create-intent', [
  authenticateToken,
  body('amount').isFloat({ min: 0.5 }),
  body('currency').optional().isIn(['usd', 'eur', 'gbp']),
  body('orderItems').isArray({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { amount, currency = 'usd', orderItems } = req.body;

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata: {
        userId: req.user.id.toString(),
        orderItems: JSON.stringify(orderItems)
      }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Payment intent creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create order after successful payment
router.post('/create-order', [
  authenticateToken,
  body('paymentIntentId').notEmpty(),
  body('shippingAddress').isObject(),
  body('billingAddress').isObject(),
  body('orderItems').isArray({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { paymentIntentId, shippingAddress, billingAddress, orderItems } = req.body;

    // Verify payment with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment not completed' });
    }

    // Generate order number
    const orderNumber = `SAF-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // Calculate total amount
    let totalAmount = 0;
    for (const item of orderItems) {
      const customProduct = await CustomProduct.findByPk(item.customProductId);
      if (customProduct) {
        totalAmount += parseFloat(customProduct.totalPrice) * item.quantity;
      }
    }
    // Round total amount to 2 decimal places
    totalAmount = parseFloat(totalAmount.toFixed(2));

    // Create order
    const order = await Order.create({
      userId: req.user.id,
      orderNumber,
      status: 'confirmed',
      totalAmount,
      shippingAddress,
      billingAddress,
      paymentMethod: 'card',
      paymentStatus: 'paid',
      stripePaymentId: paymentIntentId,
      estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    });

    // Create order items
    for (const item of orderItems) {
      if (item.customProductId) {
        // Custom product order item
        const customProduct = await CustomProduct.findByPk(item.customProductId);
        if (customProduct) {
          await OrderItem.create({
            orderId: order.id,
            customProductId: item.customProductId,
            quantity: item.quantity,
            unitPrice: parseFloat(customProduct.totalPrice),
            totalPrice: parseFloat((parseFloat(customProduct.totalPrice) * item.quantity).toFixed(2))
          });
        }
      } else if (item.productId || item.id) {
        // Regular product order item
        const productId = item.productId || item.id;
        const product = await Product.findByPk(productId);
        if (product) {
          // Create a custom product entry for regular products to maintain consistency
          const customProduct = await CustomProduct.create({
            userId: req.user.id,
            productId: product.id,
            customName: item.name || product.name,
            ingredients: [], // Empty for regular products
            totalPrice: product.basePrice,
            formula: `Base ${product.type} - ${product.description}`,
            preferences: {},
            isPublic: false
          });

          await OrderItem.create({
            orderId: order.id,
            customProductId: customProduct.id,
            quantity: item.quantity || 1,
            unitPrice: parseFloat(product.basePrice),
            totalPrice: parseFloat((parseFloat(product.basePrice) * (item.quantity || 1)).toFixed(2))
          });
        }
      }
    }

    // Fetch complete order with items
    const completeOrder = await Order.findByPk(order.id, {
      include: [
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
      ]
    });

    res.status(201).json({
      message: 'Order created successfully',
      order: completeOrder
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create COD (Cash on Delivery) order
router.post('/create-cod-order', [
  authenticateToken,
  body('shippingAddress').isObject(),
  body('billingAddress').isObject(),
  body('orderItems').isArray({ min: 1 }),
  body('totalAmount').isFloat({ min: 0.5 }),
  body('paymentMethod').equals('cod')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { shippingAddress, billingAddress, orderItems, totalAmount } = req.body;

    // Generate order number
    const orderNumber = `BC-COD-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // Create COD order
    const order = await Order.create({
      userId: req.user.id,
      orderNumber,
      status: 'pending', // COD orders start as pending
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      shippingAddress,
      billingAddress,
      paymentMethod: 'cod',
      paymentStatus: 'pending', // Will be updated when payment is collected
      stripePaymentId: null, // No Stripe payment for COD
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 days for COD
    });

    // Create order items (same logic as regular orders)
    for (const item of orderItems) {
      if (item.customProductId) {
        // Custom product order item
        const customProduct = await CustomProduct.findByPk(item.customProductId);
        if (customProduct) {
          await OrderItem.create({
            orderId: order.id,
            customProductId: item.customProductId,
            quantity: item.quantity,
            unitPrice: parseFloat(customProduct.totalPrice),
            totalPrice: parseFloat((parseFloat(customProduct.totalPrice) * item.quantity).toFixed(2))
          });
        }
      } else if (item.productId || item.id) {
        // Regular product order item
        const productId = item.productId || item.id;
        const product = await Product.findByPk(productId);
        if (product) {
          // Create a custom product entry for regular products to maintain consistency
          const customProduct = await CustomProduct.create({
            userId: req.user.id,
            productId: product.id,
            customName: item.name || product.name,
            ingredients: [], // Empty for regular products
            totalPrice: product.basePrice,
            formula: `Base ${product.type} - ${product.description}`,
            preferences: {},
            isPublic: false
          });

          await OrderItem.create({
            orderId: order.id,
            customProductId: customProduct.id,
            quantity: item.quantity || 1,
            unitPrice: parseFloat(product.basePrice),
            totalPrice: parseFloat((parseFloat(product.basePrice) * (item.quantity || 1)).toFixed(2))
          });
        }
      }
    }

    // Fetch complete order with items
    const completeOrder = await Order.findByPk(order.id, {
      include: [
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
      ]
    });

    res.status(201).json({
      message: 'COD order placed successfully',
      order: completeOrder
    });
  } catch (error) {
    console.error('COD order creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's orders
router.get('/orders', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [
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
      order: [['createdAt', 'DESC']]
    });

    res.json({
      orders,
      total: orders.length
    });
  } catch (error) {
    console.error('Orders fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get order by ID
router.get('/orders/:id', authenticateToken, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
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
      ]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Order fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

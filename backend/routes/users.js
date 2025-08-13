const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { User } = require('../models');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        hairType: user.hairType,
        skinType: user.skinType,
        preferences: user.preferences,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update user profile
router.put('/profile', [
  authenticateToken,
  body('firstName').optional().trim().isLength({ min: 2 }),
  body('lastName').optional().trim().isLength({ min: 2 }),
  body('phone').optional().isMobilePhone(),
  body('hairType').optional().isIn(['oily', 'dry', 'normal', 'combination', 'damaged']),
  body('skinType').optional().isIn(['oily', 'dry', 'normal', 'sensitive', 'combination'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { firstName, lastName, phone, hairType, skinType, preferences } = req.body;

    await User.update({
      firstName,
      lastName,
      phone,
      hairType,
      skinType,
      preferences
    }, {
      where: { id: req.user.id }
    });

    const updatedUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Change password
router.put('/password', [
  authenticateToken,
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { currentPassword, newPassword } = req.body;

    const user = await User.findByPk(req.user.id);
    const isValidPassword = await user.validatePassword(currentPassword);

    if (!isValidPassword) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    await User.update({
      password: newPassword
    }, {
      where: { id: req.user.id }
    });

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user orders
router.get('/orders', authenticateToken, async (req, res) => {
  try {
    const { Order, OrderItem, Product, CustomProduct, User } = require('../models');
    
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: OrderItem,
          include: [
            { model: Product },
            { model: CustomProduct }
          ]
        },
        {
          model: User,
          attributes: ['name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    console.error('Orders fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get specific order details
router.get('/orders/:orderId', authenticateToken, async (req, res) => {
  try {
    const { Order, OrderItem, Product, CustomProduct, User } = require('../models');
    
    const order = await Order.findOne({
      where: { 
        id: req.params.orderId,
        userId: req.user.id 
      },
      include: [
        {
          model: OrderItem,
          include: [
            { model: Product },
            { model: CustomProduct }
          ]
        },
        {
          model: User,
          attributes: ['name', 'email']
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Order details fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

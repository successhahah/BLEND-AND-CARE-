const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { Subscription, CustomProduct, Product, User } = require('../models');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Create subscription
router.post('/', [
  authenticateToken,
  body('customProductId').isInt(),
  body('frequency').isIn(['weekly', 'bi-weekly', 'monthly', 'bi-monthly', 'quarterly']),
  body('quantity').isInt({ min: 1 }),
  body('shippingAddress').isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { customProductId, frequency, quantity, shippingAddress } = req.body;

    // Verify custom product exists and belongs to user
    const customProduct = await CustomProduct.findByPk(customProductId);
    if (!customProduct) {
      return res.status(404).json({ message: 'Custom product not found' });
    }

    if (customProduct.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Calculate next delivery date
    const now = new Date();
    let nextDelivery;
    
    switch (frequency) {
      case 'weekly':
        nextDelivery = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        break;
      case 'bi-weekly':
        nextDelivery = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
        break;
      case 'monthly':
        nextDelivery = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        break;
      case 'bi-monthly':
        nextDelivery = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
        break;
      case 'quarterly':
        nextDelivery = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        nextDelivery = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    }

    const totalPrice = parseFloat((parseFloat(customProduct.totalPrice) * quantity).toFixed(2));

    // Create subscription
    const subscription = await Subscription.create({
      userId: req.user.id,
      customProductId,
      frequency,
      quantity,
      nextDelivery,
      totalPrice,
      shippingAddress
    });

    // Fetch complete subscription
    const completeSubscription = await Subscription.findByPk(subscription.id, {
      include: [
        {
          model: CustomProduct,
          as: 'customProduct',
          include: [
            { model: Product, as: 'baseProduct' }
          ]
        }
      ]
    });

    res.status(201).json({
      message: 'Subscription created successfully',
      subscription: completeSubscription
    });
  } catch (error) {
    console.error('Subscription creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's subscriptions
router.get('/', authenticateToken, async (req, res) => {
  try {
    const subscriptions = await Subscription.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: CustomProduct,
          as: 'customProduct',
          include: [
            { model: Product, as: 'baseProduct' }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      subscriptions,
      total: subscriptions.length
    });
  } catch (error) {
    console.error('Subscriptions fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update subscription
router.put('/:id', [
  authenticateToken,
  body('frequency').optional().isIn(['weekly', 'bi-weekly', 'monthly', 'bi-monthly', 'quarterly']),
  body('quantity').optional().isInt({ min: 1 }),
  body('status').optional().isIn(['active', 'paused', 'cancelled']),
  body('shippingAddress').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const subscription = await Subscription.findByPk(req.params.id);

    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    if (subscription.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { frequency, quantity, status, shippingAddress } = req.body;
    let updateData = {};

    if (frequency) updateData.frequency = frequency;
    if (quantity) updateData.quantity = quantity;
    if (status) updateData.status = status;
    if (shippingAddress) updateData.shippingAddress = shippingAddress;

    // Recalculate total price if quantity changed
    if (quantity) {
      const customProduct = await CustomProduct.findByPk(subscription.customProductId);
      updateData.totalPrice = parseFloat((parseFloat(customProduct.totalPrice) * quantity).toFixed(2));
    }

    await Subscription.update(updateData, {
      where: { id: req.params.id }
    });

    const updatedSubscription = await Subscription.findByPk(req.params.id, {
      include: [
        {
          model: CustomProduct,
          as: 'customProduct',
          include: [
            { model: Product, as: 'baseProduct' }
          ]
        }
      ]
    });

    res.json({
      message: 'Subscription updated successfully',
      subscription: updatedSubscription
    });
  } catch (error) {
    console.error('Subscription update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Cancel subscription
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const subscription = await Subscription.findByPk(req.params.id);

    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    if (subscription.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Subscription.update(
      { status: 'cancelled' },
      { where: { id: req.params.id } }
    );

    res.json({ message: 'Subscription cancelled successfully' });
  } catch (error) {
    console.error('Subscription cancellation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

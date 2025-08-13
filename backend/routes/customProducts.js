const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { CustomProduct, Product, Ingredient, User } = require('../models');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Create custom product
router.post('/', [
  authenticateToken,
  body('productId').isInt(),
  body('customName').trim().isLength({ min: 3 }),
  body('ingredients').isArray({ min: 1 }),
  body('preferences').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { productId, customName, ingredients, preferences } = req.body;

    // Verify product exists
    const baseProduct = await Product.findByPk(productId);
    if (!baseProduct) {
      return res.status(404).json({ message: 'Base product not found' });
    }

    // Calculate total price
    let totalPrice = parseFloat(baseProduct.basePrice);
    for (const ing of ingredients) {
      const ingredient = await Ingredient.findByPk(ing.ingredientId);
      if (ingredient) {
        totalPrice += (parseFloat(ingredient.price) * ing.concentration / 100);
      }
    }
    // Round to 2 decimal places for MySQL DECIMAL(10,2)
    totalPrice = parseFloat(totalPrice.toFixed(2));

    // Create custom product
    const customProduct = await CustomProduct.create({
      userId: req.user.id,
      productId,
      customName,
      ingredients,
      totalPrice,
      preferences: preferences || {},
      formula: `Custom ${baseProduct.name} with ${ingredients.length} selected ingredients`
    });

    // Fetch complete custom product with associations
    const completeCustomProduct = await CustomProduct.findByPk(customProduct.id, {
      include: [
        { model: Product, as: 'baseProduct' },
        { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName'] }
      ]
    });

    res.status(201).json({
      ...completeCustomProduct.toJSON(),
      message: 'Custom product created successfully'
    });
  } catch (error) {
    console.error('Custom product creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's custom products
router.get('/my-products', authenticateToken, async (req, res) => {
  try {
    const customProducts = await CustomProduct.findAll({
      where: { userId: req.user.id },
      include: [
        { model: Product, as: 'baseProduct' }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      customProducts,
      total: customProducts.length
    });
  } catch (error) {
    console.error('Custom products fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get custom product by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const customProduct = await CustomProduct.findByPk(req.params.id, {
      include: [
        { model: Product, as: 'baseProduct' },
        { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName'] }
      ]
    });

    if (!customProduct) {
      return res.status(404).json({ message: 'Custom product not found' });
    }

    // Check if user owns this product or if it's public
    if (customProduct.userId !== req.user.id && !customProduct.isPublic) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ customProduct });
  } catch (error) {
    console.error('Custom product fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update custom product
router.put('/:id', [
  authenticateToken,
  body('customName').optional().trim().isLength({ min: 3 }),
  body('ingredients').optional().isArray({ min: 1 }),
  body('preferences').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const customProduct = await CustomProduct.findByPk(req.params.id);

    if (!customProduct) {
      return res.status(404).json({ message: 'Custom product not found' });
    }

    if (customProduct.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { customName, ingredients, preferences } = req.body;
    let updateData = {};

    if (customName) updateData.customName = customName;
    if (preferences) updateData.preferences = preferences;

    if (ingredients) {
      // Recalculate price
      const baseProduct = await Product.findByPk(customProduct.productId);
      let totalPrice = parseFloat(baseProduct.basePrice);
      
      for (const ing of ingredients) {
        const ingredient = await Ingredient.findByPk(ing.ingredientId);
        if (ingredient) {
          totalPrice += (parseFloat(ingredient.price) * ing.concentration / 100);
        }
      }
      // Round to 2 decimal places for MySQL DECIMAL(10,2)
      totalPrice = parseFloat(totalPrice.toFixed(2));

      updateData.ingredients = ingredients;
      updateData.totalPrice = totalPrice;
    }

    await CustomProduct.update(updateData, {
      where: { id: req.params.id }
    });

    const updatedCustomProduct = await CustomProduct.findByPk(req.params.id, {
      include: [
        { model: Product, as: 'baseProduct' }
      ]
    });

    res.json({
      message: 'Custom product updated successfully',
      customProduct: updatedCustomProduct
    });
  } catch (error) {
    console.error('Custom product update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete custom product
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const customProduct = await CustomProduct.findByPk(req.params.id);

    if (!customProduct) {
      return res.status(404).json({ message: 'Custom product not found' });
    }

    if (customProduct.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await CustomProduct.destroy({
      where: { id: req.params.id }
    });

    res.json({ message: 'Custom product deleted successfully' });
  } catch (error) {
    console.error('Custom product delete error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

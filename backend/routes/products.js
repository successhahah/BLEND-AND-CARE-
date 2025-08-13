const express = require('express');
const { Op } = require('sequelize');
const { authenticateToken } = require('../middleware/auth');
const { Product } = require('../models');

const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
  try {
    const { type, search } = req.query;
    
    let whereClause = { isActive: true };
    
    if (type) {
      whereClause.type = type;
    }
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const products = await Product.findAll({
      where: whereClause,
      order: [['name', 'ASC']]
    });

    res.json({
      products,
      total: products.length
    });
  } catch (error) {
    console.error('Products fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });
  } catch (error) {
    console.error('Product fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

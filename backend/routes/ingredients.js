const express = require('express');
const { Op } = require('sequelize');
const { authenticateToken } = require('../middleware/auth');
const { Ingredient } = require('../models');

const router = express.Router();

// Get all ingredients
router.get('/', async (req, res) => {
  try {
    const { category, skinType, hairType, search } = req.query;
    
    let whereClause = { isActive: true };
    
    if (category) {
      whereClause.category = category;
    }
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const ingredients = await Ingredient.findAll({
      where: whereClause,
      order: [['name', 'ASC']]
    });

    // Filter by skin/hair type if provided
    let filteredIngredients = ingredients;
    if (skinType || hairType) {
      filteredIngredients = ingredients.filter(ingredient => {
        const suitable = ingredient.suitableFor;
        if (skinType && suitable.skinTypes && !suitable.skinTypes.includes(skinType)) {
          return false;
        }
        if (hairType && suitable.hairTypes && !suitable.hairTypes.includes(hairType)) {
          return false;
        }
        return true;
      });
    }

    res.json({
      ingredients: filteredIngredients,
      total: filteredIngredients.length
    });
  } catch (error) {
    console.error('Ingredients fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get ingredient by ID
router.get('/:id', async (req, res) => {
  try {
    const ingredient = await Ingredient.findByPk(req.params.id);
    
    if (!ingredient) {
      return res.status(404).json({ message: 'Ingredient not found' });
    }

    res.json({ ingredient });
  } catch (error) {
    console.error('Ingredient fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get ingredient recommendations
router.post('/recommendations', authenticateToken, async (req, res) => {
  try {
    const { productType, concerns, intensity } = req.body;
    const user = req.user;

    let recommendedIngredients = await Ingredient.findAll({
      where: { isActive: true },
      order: [['name', 'ASC']]
    });

    // Filter based on user's hair/skin type
    recommendedIngredients = recommendedIngredients.filter(ingredient => {
      const suitable = ingredient.suitableFor;
      
      if (user.skinType && suitable.skinTypes && suitable.skinTypes.length > 0) {
        if (!suitable.skinTypes.includes(user.skinType)) return false;
      }
      
      if (user.hairType && suitable.hairTypes && suitable.hairTypes.length > 0) {
        if (!suitable.hairTypes.includes(user.hairType)) return false;
      }
      
      return true;
    });

    // Filter by concerns if provided
    if (concerns && concerns.length > 0) {
      recommendedIngredients = recommendedIngredients.filter(ingredient => {
        return concerns.some(concern => 
          ingredient.benefits.some(benefit => 
            benefit.toLowerCase().includes(concern.toLowerCase())
          )
        );
      });
    }

    res.json({
      recommendations: recommendedIngredients.slice(0, 10),
      message: 'Ingredients recommended based on your profile and preferences'
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

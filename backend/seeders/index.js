const { sequelize, User, Product, Ingredient } = require('../models');
require('dotenv').config();

const seedData = async () => {
  try {
    // Connect to database
    await sequelize.authenticate();
    console.log('Database connected for seeding...');

    // Sync database
    await sequelize.sync({ force: true });
    console.log('Database synchronized...');

    console.log('Seeding: Removing any existing admin users...');
    await User.destroy({ where: { email: 'admin@blendandcare.com' } });
    await User.destroy({ where: { email: 'superadmin@blendandcare.com' } });

    console.log('Seeding: Creating admin users...');
    const adminUser = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@blendandcare.com',
      password: 'admin123',
      role: 'admin',
      hairType: 'normal',
      skinType: 'normal',
      isActive: true
    });
    console.log('Admin user created:', {
      email: adminUser.email,
      role: adminUser.role,
      isActive: adminUser.isActive,
      passwordHash: adminUser.password
    });

    const adminUser2 = await User.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'superadmin@blendandcare.com',
      password: 'supersecret',
      role: 'admin',
      hairType: 'normal',
      skinType: 'normal',
      isActive: true
    });
    console.log('Second admin user created:', {
      email: adminUser2.email,
      role: adminUser2.role,
      isActive: adminUser2.isActive,
      passwordHash: adminUser2.password
    });

    // Create sample users
    const johnUser = await User.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      password: 'password123',
      hairType: 'oily',
      skinType: 'normal',
      phone: '+1234567890'
    });

    const janeUser = await User.create({
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      password: 'password123',
      hairType: 'dry',
      skinType: 'sensitive',
      phone: '+1234567891'
    });

    const sampleUsers = [johnUser, janeUser];

    // Create base products
    const products = await Product.bulkCreate([
      {
        name: 'Custom Shampoo Base',
        type: 'shampoo',
        basePrice: 25.00,
        description: 'Gentle cleansing shampoo base for all hair types',
        size: 250
      },
      {
        name: 'Custom Conditioner Base',
        type: 'conditioner',
        basePrice: 30.00,
        description: 'Nourishing conditioner base for healthy hair',
        size: 250
      },
      {
        name: 'Custom Face Wash Base',
        type: 'facewash',
        basePrice: 20.00,
        description: 'Gentle face cleanser base for all skin types',
        size: 150
      },
      {
        name: 'Custom Moisturizer Base',
        type: 'moisturizer',
        basePrice: 35.00,
        description: 'Hydrating moisturizer base for daily use',
        size: 100
      },
      {
        name: 'Custom Hand Wash Base',
        type: 'handwash',
        basePrice: 15.00,
        description: 'Antibacterial hand wash base',
        size: 300
      },
      {
        name: 'Custom Body Wash Base',
        type: 'bodywash',
        basePrice: 22.00,
        description: 'Gentle body cleanser base',
        size: 400
      }
    ]);

    // Create ingredients
    const ingredients = await Ingredient.bulkCreate([
      {
        name: 'Argan Oil',
        description: 'Rich in vitamin E and essential fatty acids, argan oil deeply moisturizes and nourishes hair and skin.',
        benefits: ['Moisturizing', 'Anti-aging', 'Hair strengthening', 'Shine enhancing'],
        category: 'moisturizing',
        suitableFor: {
          hairTypes: ['dry', 'damaged', 'normal'],
          skinTypes: ['dry', 'normal'],
          concerns: ['dryness', 'frizz', 'aging']
        },
        concentration: 5.0,
        price: 3.50
      },
      {
        name: 'Hyaluronic Acid',
        description: 'A powerful humectant that can hold up to 1000 times its weight in water, providing intense hydration.',
        benefits: ['Deep hydration', 'Plumping', 'Anti-aging', 'Moisture retention'],
        category: 'moisturizing',
        suitableFor: {
          hairTypes: ['dry', 'normal'],
          skinTypes: ['dry', 'normal', 'sensitive'],
          concerns: ['dehydration', 'fine lines', 'dullness']
        },
        concentration: 2.0,
        price: 5.00
      },
      {
        name: 'Salicylic Acid',
        description: 'A beta-hydroxy acid that exfoliates inside pores, making it excellent for acne-prone skin.',
        benefits: ['Acne fighting', 'Pore cleansing', 'Exfoliation', 'Oil control'],
        category: 'acne-fighting',
        suitableFor: {
          hairTypes: ['oily'],
          skinTypes: ['oily', 'combination'],
          concerns: ['acne', 'blackheads', 'large pores']
        },
        concentration: 1.5,
        price: 2.80
      },
      {
        name: 'Niacinamide',
        description: 'A form of vitamin B3 that regulates oil production and minimizes the appearance of pores.',
        benefits: ['Oil control', 'Pore minimizing', 'Brightening', 'Anti-inflammatory'],
        category: 'soothing',
        suitableFor: {
          hairTypes: ['oily', 'normal'],
          skinTypes: ['oily', 'combination', 'sensitive'],
          concerns: ['large pores', 'oiliness', 'redness']
        },
        concentration: 3.0,
        price: 2.20
      },
      {
        name: 'Retinol',
        description: 'A vitamin A derivative that promotes cell turnover and collagen production for anti-aging benefits.',
        benefits: ['Anti-aging', 'Wrinkle reduction', 'Skin renewal', 'Texture improvement'],
        category: 'anti-aging',
        suitableFor: {
          hairTypes: [],
          skinTypes: ['normal', 'oily'],
          concerns: ['aging', 'wrinkles', 'texture', 'sun damage']
        },
        concentration: 0.5,
        price: 8.00
      },
      {
        name: 'Ceramides',
        description: 'Lipid molecules that help restore and maintain the skin barrier, preventing moisture loss.',
        benefits: ['Barrier repair', 'Moisture retention', 'Protection', 'Soothing'],
        category: 'moisturizing',
        suitableFor: {
          hairTypes: ['dry', 'damaged'],
          skinTypes: ['dry', 'sensitive', 'normal'],
          concerns: ['dryness', 'sensitivity', 'barrier damage']
        },
        concentration: 2.5,
        price: 4.20
      },
      {
        name: 'Tea Tree Oil',
        description: 'A natural antiseptic and anti-inflammatory ingredient that helps fight acne and scalp issues.',
        benefits: ['Antibacterial', 'Anti-inflammatory', 'Acne fighting', 'Scalp health'],
        category: 'acne-fighting',
        suitableFor: {
          hairTypes: ['oily'],
          skinTypes: ['oily', 'combination'],
          concerns: ['acne', 'dandruff', 'scalp irritation']
        },
        concentration: 1.0,
        price: 1.80
      },
      {
        name: 'Aloe Vera',
        description: 'A soothing plant extract that calms irritation and provides gentle hydration.',
        benefits: ['Soothing', 'Anti-inflammatory', 'Healing', 'Hydrating'],
        category: 'soothing',
        suitableFor: {
          hairTypes: ['all'],
          skinTypes: ['sensitive', 'normal', 'dry'],
          concerns: ['irritation', 'redness', 'sensitivity']
        },
        concentration: 10.0,
        price: 1.20
      },
      {
        name: 'Vitamin C',
        description: 'A powerful antioxidant that brightens skin tone and protects against environmental damage.',
        benefits: ['Brightening', 'Antioxidant protection', 'Collagen support', 'Even skin tone'],
        category: 'anti-aging',
        suitableFor: {
          hairTypes: [],
          skinTypes: ['normal', 'dry', 'combination'],
          concerns: ['dullness', 'dark spots', 'aging']
        },
        concentration: 10.0,
        price: 3.80
      },
      {
        name: 'Coconut Oil',
        description: 'A deeply moisturizing oil that penetrates hair and skin for intensive nourishment.',
        benefits: ['Deep conditioning', 'Moisture', 'Shine', 'Protection'],
        category: 'moisturizing',
        suitableFor: {
          hairTypes: ['dry', 'damaged', 'normal'],
          skinTypes: ['dry', 'normal'],
          concerns: ['dryness', 'damage', 'lack of shine']
        },
        concentration: 8.0,
        price: 1.50
      },
      {
        name: 'Lavender Essential Oil',
        description: 'A calming essential oil with antiseptic properties and a relaxing fragrance.',
        benefits: ['Calming', 'Antiseptic', 'Relaxing fragrance', 'Sleep promoting'],
        category: 'fragrance',
        suitableFor: {
          hairTypes: ['all'],
          skinTypes: ['all'],
          concerns: ['stress', 'sleep', 'relaxation']
        },
        concentration: 1.0,
        price: 2.50
      },
      {
        name: 'Glycolic Acid',
        description: 'An alpha-hydroxy acid that provides gentle exfoliation and improves skin texture.',
        benefits: ['Exfoliation', 'Texture improvement', 'Brightening', 'Pore refining'],
        category: 'exfoliating',
        suitableFor: {
          hairTypes: [],
          skinTypes: ['normal', 'oily'],
          concerns: ['texture', 'dullness', 'fine lines']
        },
        concentration: 5.0,
        price: 3.20
      }
    ]);

    console.log('✅ Seed data created successfully!');
    console.log(`👤 Admin user: admin@blendandcare.com / admin123`);
    console.log(`👥 Sample users: john@example.com / password123, jane@example.com / password123`);
    console.log(`📦 Created ${products.length} base products`);
    console.log(`🧪 Created ${ingredients.length} ingredients`);
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    await sequelize.close();
  }
};

// Run seeding if called directly
if (require.main === module) {
  seedData();
}

module.exports = { seedData };

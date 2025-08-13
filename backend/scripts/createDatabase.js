const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'cyberlord',
    password: process.env.DB_PASSWORD || 'cyberlord'
  });

  try {
    // Create database if it doesn't exist
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'backend'} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Database '${process.env.DB_NAME || 'backend'}' created successfully!`);
    
    // Show databases to confirm
    const [databases] = await connection.execute('SHOW DATABASES');
    console.log('📋 Available databases:');
    databases.forEach(db => {
      if (db.Database === (process.env.DB_NAME || 'backend')) {
        console.log(`   ✓ ${db.Database} (current)`);
      } else {
        console.log(`   - ${db.Database}`);
      }
    });

  } catch (error) {
    console.error('❌ Error creating database:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n🔧 Troubleshooting steps:');
      console.log('1. Make sure MySQL is running');
      console.log('2. Check your MySQL credentials in .env file');
      console.log('3. Try connecting to MySQL manually: mysql -u root -p');
      console.log('4. If needed, reset MySQL root password');
    }
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  createDatabase();
}

module.exports = createDatabase;

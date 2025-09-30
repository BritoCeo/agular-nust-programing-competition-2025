require('dotenv').config();
const { sequelize } = require('./src/models');

async function checkDatabase() {
  try {
    console.log('🔍 Checking database...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connected');
    
    // Check users table
    const [users] = await sequelize.query('SELECT id, name, email, specialization FROM users LIMIT 5');
    console.log('👥 Users in database:', users);
    
    // Check if specific user exists
    const [sarah] = await sequelize.query('SELECT id, name, email, specialization FROM users WHERE email = ?', {
      replacements: ['sarah.johnson@mesmtf.com']
    });
    console.log('👩‍⚕️ Sarah Johnson:', sarah);
    
  } catch (error) {
    console.error('❌ Database check failed:', error);
  } finally {
    await sequelize.close();
  }
}

checkDatabase();

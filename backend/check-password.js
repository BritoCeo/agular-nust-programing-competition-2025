require('dotenv').config();
const { sequelize } = require('./src/models');
const bcrypt = require('bcryptjs');

async function checkPassword() {
  try {
    console.log('🔍 Checking admin password...');
    
    // Get admin user
    const [admin] = await sequelize.query('SELECT id, name, email, password FROM users WHERE email = ?', {
      replacements: ['admin@mesmtf.com']
    });
    
    if (admin.length > 0) {
      console.log('👤 Admin user found:', admin[0].name, admin[0].email);
      console.log('🔐 Password hash:', admin[0].password);
      
      // Test different passwords
      const passwords = ['password123', 'admin123', 'password', 'admin'];
      
      for (const pwd of passwords) {
        const isValid = await bcrypt.compare(pwd, admin[0].password);
        console.log(`🔑 Testing password "${pwd}": ${isValid ? '✅ VALID' : '❌ Invalid'}`);
      }
    } else {
      console.log('❌ Admin user not found');
    }
    
  } catch (error) {
    console.error('❌ Password check failed:', error);
  } finally {
    await sequelize.close();
  }
}

checkPassword();

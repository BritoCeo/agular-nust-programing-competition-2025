require('dotenv').config();
const { User } = require('./src/models');

async function debugAuth() {
  try {
    console.log('🔍 Debugging authentication...');
    
    const email = 'admin@mesmtf.com';
    const password = 'password123';
    
    // Test findByEmail
    console.log('1. Testing findByEmail...');
    const user = await User.findByEmail(email);
    console.log('User found:', user ? 'Yes' : 'No');
    if (user) {
      console.log('User details:', {
        id: user.id,
        name: user.name,
        email: user.email,
        is_active: user.is_active,
        specialization: user.specialization
      });
    }
    
    if (user) {
      // Test password validation
      console.log('2. Testing password validation...');
      const isValid = await user.validatePassword(password);
      console.log('Password valid:', isValid);
      
      // Test is_active check
      console.log('3. Testing is_active check...');
      console.log('is_active value:', user.is_active);
      console.log('is_active type:', typeof user.is_active);
      console.log('!user.is_active:', !user.is_active);
    }
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    await require('./src/models').sequelize.close();
  }
}

debugAuth();

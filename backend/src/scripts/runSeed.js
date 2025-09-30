const { sequelize } = require('../models');
const seedData = require('./seedData');

const runSeed = async () => {
  try {
    console.log('🚀 Starting MESMTF Data Seeding...');
    
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');
    
    // Database tables already exist, no need to sync
    console.log('✅ Database tables already exist');
    
    // Run seeding
    await seedData();
    
    console.log('🎉 Data seeding completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

runSeed();

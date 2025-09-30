require('dotenv').config({ path: './config.env' });
const { sequelize } = require('./src/models');

async function checkSchema() {
  console.log('🔍 Checking database schema...');
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Check diseases table structure
    const [diseasesColumns] = await sequelize.query('DESCRIBE diseases');
    console.log('🦠 Diseases table columns:');
    diseasesColumns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    // Check symptoms table structure
    const [symptomsColumns] = await sequelize.query('DESCRIBE symptoms');
    console.log('🩺 Symptoms table columns:');
    symptomsColumns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    // Check diagnoses table structure
    const [diagnosesColumns] = await sequelize.query('DESCRIBE diagnoses');
    console.log('🔬 Diagnoses table columns:');
    diagnosesColumns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

  } catch (error) {
    console.error('❌ Error checking schema:', error);
  } finally {
    await sequelize.close();
  }
}

checkSchema();

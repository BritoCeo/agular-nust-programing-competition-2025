require('dotenv').config({ path: './config.env' });
const { sequelize, User, Diagnosis, Appointment, Treatment } = require('./src/models');

async function debugDashboard() {
  console.log('🔍 Debugging dashboard...');
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Test basic counts
    console.log('📊 Testing basic counts...');
    const totalPatients = await User.count({ where: { specialization: null } });
    const totalDoctors = await User.count({ where: { specialization: { [require('sequelize').Op.ne]: null } } });
    const totalAppointments = await Appointment.count();
    const totalDiagnoses = await Diagnosis.count();
    const totalTreatments = await Treatment.count();

    console.log('✅ Counts:', {
      totalPatients,
      totalDoctors,
      totalAppointments,
      totalDiagnoses,
      totalTreatments
    });

    // Test recent diagnoses
    console.log('🔬 Testing recent diagnoses...');
    const recentDiagnoses = await Diagnosis.findAll({
      limit: 5,
      order: [['created_at', 'DESC']]
    });
    console.log('✅ Recent diagnoses:', recentDiagnoses.length);

    // Test upcoming appointments
    console.log('📅 Testing upcoming appointments...');
    const upcomingAppointments = await Appointment.findAll({
      where: {
        appointment_date: { [require('sequelize').Op.gte]: new Date() }
      },
      limit: 5,
      order: [['appointment_date', 'ASC']]
    });
    console.log('✅ Upcoming appointments:', upcomingAppointments.length);

    console.log('🎉 Dashboard debug completed successfully!');

  } catch (error) {
    console.error('❌ Dashboard debug failed:', error);
  } finally {
    await sequelize.close();
  }
}

debugDashboard();

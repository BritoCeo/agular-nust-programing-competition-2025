const { User, Diagnosis, Appointment, Treatment, Symptom, Disease } = require('../models');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    // Get basic counts
    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      totalDiagnoses,
      totalTreatments,
      recentDiagnoses,
      upcomingAppointments
    ] = await Promise.all([
      User.count({ where: { specialization: null } }),
      User.count({ where: { specialization: { [require('sequelize').Op.ne]: null } } }),
      Appointment.count(),
      Diagnosis.count(),
      Treatment.count(),
      Diagnosis.findAll({
        limit: 5,
        order: [['created_at', 'DESC']]
      }),
      Appointment.findAll({
        where: {
          appointment_date: { [require('sequelize').Op.gte]: new Date() }
        },
        limit: 5,
        order: [['appointment_date', 'ASC']]
      })
    ]);

    // Calculate statistics
    const stats = {
      overview: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalDiagnoses,
        totalTreatments
      },
      recentActivity: {
        recentDiagnoses: recentDiagnoses.map(d => ({
          id: d.id,
          patient: 'Patient',
          doctor: 'Doctor',
          diagnosis: d.diagnosis,
          confidence: d.confidence_score,
          status: d.status,
          date: d.created_at
        })),
        upcomingAppointments: upcomingAppointments.map(a => ({
          id: a.id,
          patient: 'Patient',
          doctor: 'Doctor',
          date: a.appointment_date,
          time: a.appointment_time,
          status: a.status,
          type: a.type
        }))
      }
    };

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve dashboard data',
      error: error.message
    });
  }
};

// Get quick actions
const getQuickActions = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    // Get available doctors for appointments
    const availableDoctors = await User.findAll({
      where: {
        specialization: { [require('sequelize').Op.ne]: null },
        is_active: true
      },
      attributes: ['id', 'name', 'specialization', 'phone'],
      limit: 10
    });

    // Get recent patients
    const recentPatients = await User.findAll({
      where: { specialization: null },
      attributes: ['id', 'name', 'email', 'phone'],
      limit: 10,
      order: [['created_at', 'DESC']]
    });

    // Get available symptoms for diagnosis
    const availableSymptoms = await Symptom.findAll({
      where: { is_common: true },
      attributes: ['id', 'name', 'category', 'severity_level'],
      limit: 20
    });

    const quickActions = {
      availableDoctors: availableDoctors.map(d => ({
        id: d.id,
        name: d.name,
        specialization: d.specialization,
        phone: d.phone
      })),
      recentPatients: recentPatients.map(p => ({
        id: p.id,
        name: p.name,
        email: p.email,
        phone: p.phone
      })),
      availableSymptoms: availableSymptoms.map(s => ({
        id: s.id,
        name: s.name,
        category: s.category,
        severity: s.severity_level
      }))
    };

    res.json({
      success: true,
      data: quickActions
    });

  } catch (error) {
    console.error('Quick actions error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve quick action data',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getQuickActions
};

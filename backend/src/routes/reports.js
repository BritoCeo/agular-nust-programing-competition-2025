const express = require('express');
const { Diagnosis, Patient, Doctor, Appointment, Treatment } = require('../models');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reports/statistics
// @desc    Get system statistics
// @access  Private (Admin, Doctor)
router.get('/statistics', auth, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalDiagnoses,
      totalAppointments,
      totalTreatments
    ] = await Promise.all([
      require('../models').Patient.count(),
      require('../models').Doctor.count(),
      Diagnosis.count(),
      Appointment.count(),
      Treatment.count()
    ]);

    // Get diagnosis statistics
    const diagnosisStats = await Diagnosis.getStatistics();
    
    // Get recent diagnoses
    const recentDiagnoses = await Diagnosis.findAll({
      include: [
        { 
          model: require('../models').Patient,
          include: [{ model: require('../models').User, attributes: ['firstName', 'lastName'] }]
        },
        { 
          model: require('../models').Doctor,
          include: [{ model: require('../models').User, attributes: ['firstName', 'lastName'] }]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    res.json({
      statistics: {
        totalPatients,
        totalDoctors,
        totalDiagnoses,
        totalAppointments,
        totalTreatments,
        diagnosisStats
      },
      recentDiagnoses,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      error: 'Failed to get statistics',
      message: 'Unable to retrieve system statistics'
    });
  }
});

// @route   GET /api/reports/diagnosis
// @desc    Get diagnosis reports
// @access  Private (Admin, Doctor)
router.get('/diagnosis', auth, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const { startDate, endDate, status, limit = 10, offset = 0 } = req.query;
    
    let whereClause = {};
    
    // Filter by date range
    if (startDate && endDate) {
      whereClause.createdAt = {
        [require('sequelize').Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }
    
    // Filter by status
    if (status) {
      whereClause.status = status;
    }

    const diagnoses = await Diagnosis.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: require('../models').Patient,
          include: [{ model: require('../models').User, attributes: ['firstName', 'lastName', 'email'] }]
        },
        { 
          model: require('../models').Doctor,
          include: [{ model: require('../models').User, attributes: ['firstName', 'lastName', 'email'] }]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      diagnoses: diagnoses.rows,
      total: diagnoses.count,
      page: Math.floor(parseInt(offset) / parseInt(limit)) + 1,
      limit: parseInt(limit),
      totalPages: Math.ceil(diagnoses.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get diagnosis reports error:', error);
    res.status(500).json({
      error: 'Failed to get diagnosis reports',
      message: 'Unable to retrieve diagnosis reports'
    });
  }
});

// @route   GET /api/reports/patients
// @desc    Get patient reports
// @access  Private (Admin, Doctor)
router.get('/patients', auth, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const { startDate, endDate, limit = 10, offset = 0 } = req.query;
    
    let whereClause = {};
    
    // Filter by date range
    if (startDate && endDate) {
      whereClause.createdAt = {
        [require('sequelize').Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const patients = await require('../models').Patient.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: require('../models').User,
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'gender']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      patients: patients.rows,
      total: patients.count,
      page: Math.floor(parseInt(offset) / parseInt(limit)) + 1,
      limit: parseInt(limit),
      totalPages: Math.ceil(patients.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get patient reports error:', error);
    res.status(500).json({
      error: 'Failed to get patient reports',
      message: 'Unable to retrieve patient reports'
    });
  }
});

// @route   GET /api/reports/appointments
// @desc    Get appointment reports
// @access  Private (Admin, Doctor)
router.get('/appointments', auth, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const { startDate, endDate, status, limit = 10, offset = 0 } = req.query;
    
    let whereClause = {};
    
    // Filter by date range
    if (startDate && endDate) {
      whereClause.appointmentDate = {
        [require('sequelize').Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }
    
    // Filter by status
    if (status) {
      whereClause.status = status;
    }

    const appointments = await Appointment.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: require('../models').Patient,
          include: [{ model: require('../models').User, attributes: ['firstName', 'lastName', 'email'] }]
        },
        { 
          model: require('../models').Doctor,
          include: [{ model: require('../models').User, attributes: ['firstName', 'lastName', 'email'] }]
        }
      ],
      order: [['appointmentDate', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      appointments: appointments.rows,
      total: appointments.count,
      page: Math.floor(parseInt(offset) / parseInt(limit)) + 1,
      limit: parseInt(limit),
      totalPages: Math.ceil(appointments.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get appointment reports error:', error);
    res.status(500).json({
      error: 'Failed to get appointment reports',
      message: 'Unable to retrieve appointment reports'
    });
  }
});

module.exports = router;

const express = require('express');
const { body, validationResult } = require('express-validator');
const { Patient, User, Diagnosis, Appointment } = require('../models');
const { auth, authorize, canAccessOwnData } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/patients
// @desc    Get all patients
// @access  Private (Admin, Doctor, Nurse, Receptionist)
router.get('/', auth, authorize('admin', 'doctor', 'nurse', 'receptionist'), async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    
    let whereClause = {};
    let userWhereClause = {};
    
    // Search functionality
    if (search) {
      userWhereClause = {
        [require('sequelize').Op.or]: [
          { firstName: { [require('sequelize').Op.like]: `%${search}%` } },
          { lastName: { [require('sequelize').Op.like]: `%${search}%` } },
          { email: { [require('sequelize').Op.like]: `%${search}%` } }
        ]
      };
    }

    const patients = await Patient.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: User, 
          where: userWhereClause,
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'gender']
        }
      ],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      patients: patients.rows,
      total: patients.count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(patients.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({
      error: 'Failed to get patients',
      message: 'Unable to retrieve patients list'
    });
  }
});

// @route   GET /api/patients/:id
// @desc    Get specific patient
// @access  Private
router.get('/:id', auth, canAccessOwnData, async (req, res) => {
  try {
    const patient = await Patient.findByPk(req.params.id, {
      include: [
        { 
          model: User, 
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'gender', 'address']
        }
      ]
    });

    if (!patient) {
      return res.status(404).json({
        error: 'Patient not found',
        message: 'The requested patient does not exist'
      });
    }

    res.json(patient.getFullInfo());

  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({
      error: 'Failed to get patient',
      message: 'Unable to retrieve patient details'
    });
  }
});

// @route   PUT /api/patients/:id
// @desc    Update patient information
// @access  Private
router.put('/:id', auth, canAccessOwnData, [
  body('bloodType').optional().isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  body('emergencyContact').optional().isString().trim(),
  body('emergencyPhone').optional().isMobilePhone(),
  body('medicalHistory').optional().isString().trim(),
  body('allergies').optional().isString().trim(),
  body('currentMedications').optional().isString().trim(),
  body('insuranceProvider').optional().isString().trim(),
  body('insuranceNumber').optional().isString().trim(),
  body('preferredLanguage').optional().isString().trim()
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        details: errors.array()
      });
    }

    const patient = await Patient.findByPk(req.params.id);
    if (!patient) {
      return res.status(404).json({
        error: 'Patient not found',
        message: 'The requested patient does not exist'
      });
    }

    // Update patient information
    const allowedFields = [
      'bloodType', 'emergencyContact', 'emergencyPhone', 
      'medicalHistory', 'allergies', 'currentMedications',
      'insuranceProvider', 'insuranceNumber', 'preferredLanguage'
    ];

    const updateData = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    await patient.update(updateData);

    res.json({
      message: 'Patient information updated successfully',
      patient: patient.getFullInfo()
    });

  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({
      error: 'Update failed',
      message: 'Unable to update patient information'
    });
  }
});

// @route   GET /api/patients/:id/diagnoses
// @desc    Get patient's diagnosis history
// @access  Private
router.get('/:id/diagnoses', auth, canAccessOwnData, async (req, res) => {
  try {
    const { status, limit = 10, offset = 0 } = req.query;

    let whereClause = { patientId: req.params.id };
    if (status) {
      whereClause.status = status;
    }

    const diagnoses = await Diagnosis.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: require('../models').Doctor, 
          include: [{ model: User, attributes: ['id', 'firstName', 'lastName'] }]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      diagnoses: diagnoses.rows,
      total: diagnoses.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

  } catch (error) {
    console.error('Get patient diagnoses error:', error);
    res.status(500).json({
      error: 'Failed to get patient diagnoses',
      message: 'Unable to retrieve patient diagnosis history'
    });
  }
});

// @route   GET /api/patients/:id/appointments
// @desc    Get patient's appointments
// @access  Private
router.get('/:id/appointments', auth, canAccessOwnData, async (req, res) => {
  try {
    const { status, limit = 10, offset = 0 } = req.query;

    let whereClause = { patientId: req.params.id };
    if (status) {
      whereClause.status = status;
    }

    const appointments = await Appointment.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: require('../models').Doctor, 
          include: [{ model: User, attributes: ['id', 'firstName', 'lastName', 'email'] }]
        }
      ],
      order: [['appointmentDate', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      appointments: appointments.rows,
      total: appointments.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

  } catch (error) {
    console.error('Get patient appointments error:', error);
    res.status(500).json({
      error: 'Failed to get patient appointments',
      message: 'Unable to retrieve patient appointments'
    });
  }
});

// @route   GET /api/patients/:id/medical-records
// @desc    Get patient's medical records
// @access  Private
router.get('/:id/medical-records', auth, canAccessOwnData, async (req, res) => {
  try {
    const { type, limit = 10, offset = 0 } = req.query;

    let whereClause = { patientId: req.params.id };
    if (type) {
      whereClause.type = type;
    }

    const medicalRecords = await require('../models').MedicalRecord.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: require('../models').Doctor, 
          include: [{ model: User, attributes: ['id', 'firstName', 'lastName'] }]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      medicalRecords: medicalRecords.rows,
      total: medicalRecords.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

  } catch (error) {
    console.error('Get patient medical records error:', error);
    res.status(500).json({
      error: 'Failed to get patient medical records',
      message: 'Unable to retrieve patient medical records'
    });
  }
});

// @route   GET /api/patients/search/:term
// @desc    Search patients
// @access  Private (Admin, Doctor, Nurse, Receptionist)
router.get('/search/:term', auth, authorize('admin', 'doctor', 'nurse', 'receptionist'), async (req, res) => {
  try {
    const searchTerm = req.params.term;
    const patients = await Patient.searchPatients(searchTerm);

    res.json({
      patients: patients,
      total: patients.length
    });

  } catch (error) {
    console.error('Search patients error:', error);
    res.status(500).json({
      error: 'Search failed',
      message: 'Unable to search patients'
    });
  }
});

// @route   GET /api/patients/statistics/overview
// @desc    Get patient statistics
// @access  Private (Admin, Doctor)
router.get('/statistics/overview', auth, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const totalPatients = await Patient.count();
    const activePatients = await Patient.count({ where: { isActive: true } });
    const newPatientsThisMonth = await Patient.count({
      where: {
        createdAt: {
          [require('sequelize').Op.gte]: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        }
      }
    });

    res.json({
      statistics: {
        totalPatients,
        activePatients,
        newPatientsThisMonth,
        inactivePatients: totalPatients - activePatients
      },
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Get patient statistics error:', error);
    res.status(500).json({
      error: 'Failed to get statistics',
      message: 'Unable to retrieve patient statistics'
    });
  }
});

module.exports = router;
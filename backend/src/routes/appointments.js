const express = require('express');
const { body, validationResult } = require('express-validator');
const { Appointment, Patient, Doctor, User } = require('../models');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/appointments
// @desc    Create new appointment
// @access  Private
router.post('/', auth, [
  body('patientId').isInt(),
  body('doctorId').isInt(),
  body('appointmentDate').isISO8601(),
  body('appointmentTime').isString().trim(),
  body('reason').isString().trim(),
  body('notes').optional().isString().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        details: errors.array()
      });
    }

    const { patientId, doctorId, appointmentDate, appointmentTime, reason, notes } = req.body;

    // Check if patient exists
    const patient = await Patient.findByPk(patientId);
    if (!patient) {
      return res.status(404).json({
        error: 'Patient not found',
        message: 'The specified patient does not exist'
      });
    }

    // Check if doctor exists
    const doctor = await Doctor.findByPk(doctorId);
    if (!doctor) {
      return res.status(404).json({
        error: 'Doctor not found',
        message: 'The specified doctor does not exist'
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      patientId,
      doctorId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      reason,
      notes,
      status: 'scheduled',
      createdBy: req.user.userId
    });

    res.status(201).json({
      message: 'Appointment created successfully',
      appointment: appointment
    });

  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({
      error: 'Appointment creation failed',
      message: 'Unable to create appointment'
    });
  }
});

// @route   GET /api/appointments
// @desc    Get appointments
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { patientId, doctorId, status, date, limit = 10, offset = 0 } = req.query;
    
    let whereClause = {};
    
    // Filter by patient
    if (patientId) {
      whereClause.patientId = patientId;
    } else if (req.user.role === 'patient') {
      whereClause.patientId = req.user.userId;
    }
    
    // Filter by doctor
    if (doctorId) {
      whereClause.doctorId = doctorId;
    } else if (req.user.role === 'doctor') {
      whereClause.doctorId = req.user.userId;
    }
    
    // Filter by status
    if (status) {
      whereClause.status = status;
    }
    
    // Filter by date
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      whereClause.appointmentDate = {
        [require('sequelize').Op.between]: [startDate, endDate]
      };
    }

    const appointments = await Appointment.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: Patient, 
          include: [{ model: User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] }]
        },
        { 
          model: Doctor, 
          include: [{ model: User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] }]
        }
      ],
      order: [['appointmentDate', 'ASC'], ['appointmentTime', 'ASC']],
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
    console.error('Get appointments error:', error);
    res.status(500).json({
      error: 'Failed to get appointments',
      message: 'Unable to retrieve appointments'
    });
  }
});

// @route   GET /api/appointments/:id
// @desc    Get specific appointment
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id, {
      include: [
        { 
          model: Patient, 
          include: [{ model: User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] }]
        },
        { 
          model: Doctor, 
          include: [{ model: User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] }]
        }
      ]
    });

    if (!appointment) {
      return res.status(404).json({
        error: 'Appointment not found',
        message: 'The requested appointment does not exist'
      });
    }

    res.json(appointment);

  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({
      error: 'Failed to get appointment',
      message: 'Unable to retrieve appointment details'
    });
  }
});

// @route   PUT /api/appointments/:id/status
// @desc    Update appointment status
// @access  Private
router.put('/:id/status', auth, [
  body('status').isIn(['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show']),
  body('notes').optional().isString().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        details: errors.array()
      });
    }

    const { status, notes } = req.body;

    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        error: 'Appointment not found',
        message: 'The requested appointment does not exist'
      });
    }

    // Update appointment
    appointment.status = status;
    if (notes) {
      appointment.notes = notes;
    }
    await appointment.save();

    res.json({
      message: 'Appointment status updated successfully',
      appointment: appointment
    });

  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({
      error: 'Update failed',
      message: 'Unable to update appointment status'
    });
  }
});

module.exports = router;
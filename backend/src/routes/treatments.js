const express = require('express');
const { body, validationResult } = require('express-validator');
const { Treatment, Diagnosis, Doctor, Drug } = require('../models');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/treatments
// @desc    Create new treatment
// @access  Private (Doctor, Admin)
router.post('/', auth, authorize('doctor', 'admin'), [
  body('diagnosisId').isInt(),
  body('treatmentPlan').isString().trim(),
  body('medications').isArray(),
  body('duration').isString().trim(),
  body('instructions').optional().isString().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        details: errors.array()
      });
    }

    const { diagnosisId, treatmentPlan, medications, duration, instructions } = req.body;

    // Check if diagnosis exists
    const diagnosis = await Diagnosis.findByPk(diagnosisId);
    if (!diagnosis) {
      return res.status(404).json({
        error: 'Diagnosis not found',
        message: 'The specified diagnosis does not exist'
      });
    }

    // Create treatment
    const treatment = await Treatment.create({
      diagnosisId,
      doctorId: req.user.userId,
      treatmentPlan,
      medications: JSON.stringify(medications),
      duration,
      instructions,
      status: 'active'
    });

    res.status(201).json({
      message: 'Treatment created successfully',
      treatment: treatment
    });

  } catch (error) {
    console.error('Create treatment error:', error);
    res.status(500).json({
      error: 'Treatment creation failed',
      message: 'Unable to create treatment'
    });
  }
});

// @route   GET /api/treatments
// @desc    Get treatments
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { patientId, doctorId, status, limit = 10, offset = 0 } = req.query;
    
    let whereClause = {};
    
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

    const treatments = await Treatment.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: Diagnosis,
          include: [
            { 
              model: require('../models').Patient,
              include: [{ model: require('../models').User, attributes: ['id', 'firstName', 'lastName'] }]
            }
          ]
        },
        { 
          model: Doctor, 
          include: [{ model: require('../models').User, attributes: ['id', 'firstName', 'lastName'] }]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      treatments: treatments.rows,
      total: treatments.count,
      page: Math.floor(parseInt(offset) / parseInt(limit)) + 1,
      limit: parseInt(limit),
      totalPages: Math.ceil(treatments.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get treatments error:', error);
    res.status(500).json({
      error: 'Failed to get treatments',
      message: 'Unable to retrieve treatments'
    });
  }
});

module.exports = router;

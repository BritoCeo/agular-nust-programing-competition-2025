const express = require('express');
const { body, validationResult } = require('express-validator');
const { Diagnosis, Patient, Doctor, User } = require('../models');
const ExpertSystem = require('../services/ExpertSystem');
const { auth, authorize, canAccess } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/diagnosis/analyze
// @desc    Analyze symptoms using expert system
// @access  Private
router.post('/analyze', auth, [
  body('symptoms').isArray({ min: 1 }),
  body('symptoms.*').isString().trim(),
  body('patientId').optional().isInt(),
  body('additionalInfo').optional().isString().trim()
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

    const { symptoms, patientId, additionalInfo } = req.body;

    // Run expert system analysis
    const expertSystem = new ExpertSystem();
    const analysisResult = await expertSystem.analyze(symptoms);

    // Save diagnosis to database
    const diagnosis = await Diagnosis.create({
      patient_id: patientId || (req.user.role === 'patient' ? req.user.userId : null),
      doctor_id: req.user.role === 'doctor' ? req.user.userId : null,
      symptoms: symptoms,
      diagnosis: analysisResult.probableConditions[0]?.name || 'Unknown',
      confidence_score: analysisResult.confidence,
      notes: additionalInfo || '',
      patient_data: { symptoms, additionalInfo },
      analysis_data: analysisResult,
      status: 'tentative'
    });

    res.status(200).json({
      id: diagnosis.id,
      ...analysisResult,
      timestamp: diagnosis.createdAt
    });

  } catch (error) {
    console.error('Diagnosis analysis error:', error);
    res.status(500).json({
      error: 'Analysis failed',
      message: 'Unable to analyze symptoms'
    });
  }
});

// @route   GET /api/diagnosis/symptoms
// @desc    Get all available symptoms
// @access  Public
router.get('/symptoms', async (req, res) => {
  try {
    const { Symptom } = require('../models');
    const symptoms = await Symptom.findAll({
      attributes: ['id', 'name', 'category', 'severity_level', 'symptom_strength', 'is_common'],
      order: [['name', 'ASC']]
    });

    res.json({
      symptoms: symptoms,
      categories: {
        general: symptoms.filter(s => s.category === 'General'),
        fever: symptoms.filter(s => s.category === 'General' && s.name.toLowerCase().includes('fever')),
        digestive: symptoms.filter(s => s.category === 'Gastrointestinal'),
        respiratory: symptoms.filter(s => s.category === 'Respiratory'),
        neurological: symptoms.filter(s => s.category === 'Neurological'),
        dermatological: symptoms.filter(s => s.category === 'Dermatological')
      }
    });

  } catch (error) {
    console.error('Get symptoms error:', error);
    res.status(500).json({
      error: 'Failed to get symptoms',
      message: 'Unable to retrieve symptoms list'
    });
  }
});

// @route   GET /api/diagnosis/history
// @desc    Get diagnosis history for patient
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const { patientId, status, limit = 10, offset = 0 } = req.query;

    let whereClause = {};
    
    // Filter by patient ID
    if (patientId) {
      whereClause.patientId = patientId;
    } else if (req.user.role === 'patient') {
      whereClause.patientId = req.user.userId;
    }

    // Filter by status
    if (status) {
      whereClause.status = status;
    }

    const diagnoses = await Diagnosis.findAll({
      where: whereClause,
      include: [
        { 
          model: Patient, 
          include: [{ model: User, attributes: ['id', 'firstName', 'lastName', 'email'] }]
        },
        { 
          model: Doctor, 
          include: [{ model: User, attributes: ['id', 'firstName', 'lastName', 'email'] }]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      diagnoses: diagnoses,
      total: diagnoses.length
    });

  } catch (error) {
    console.error('Get diagnosis history error:', error);
    res.status(500).json({
      error: 'Failed to get diagnosis history',
      message: 'Unable to retrieve diagnosis history'
    });
  }
});

// @route   GET /api/diagnosis/:id
// @desc    Get specific diagnosis details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const diagnosis = await Diagnosis.findByPk(req.params.id, {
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

    if (!diagnosis) {
      return res.status(404).json({
        error: 'Diagnosis not found',
        message: 'The requested diagnosis does not exist'
      });
    }

    // Check if user can access this diagnosis
    if (req.user.role === 'patient' && diagnosis.patientId !== req.user.userId) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You can only view your own diagnoses'
      });
    }

    res.json(diagnosis);

  } catch (error) {
    console.error('Get diagnosis error:', error);
    res.status(500).json({
      error: 'Failed to get diagnosis',
      message: 'Unable to retrieve diagnosis details'
    });
  }
});

// @route   PUT /api/diagnosis/:id/status
// @desc    Update diagnosis status (doctor only)
// @access  Private
router.put('/:id/status', auth, authorize('doctor', 'admin'), [
  body('status').isIn(['pending', 'confirmed', 'rejected', 'under_review']),
  body('doctorNotes').optional().isString().trim(),
  body('finalDiagnosis').optional().isString().trim(),
  body('severity').optional().isIn(['mild', 'moderate', 'severe', 'critical']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent'])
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

    const { status, doctorNotes, finalDiagnosis, severity, priority } = req.body;

    const diagnosis = await Diagnosis.findByPk(req.params.id);
    if (!diagnosis) {
      return res.status(404).json({
        error: 'Diagnosis not found',
        message: 'The requested diagnosis does not exist'
      });
    }

    // Update diagnosis
    await diagnosis.updateStatus(status, doctorNotes);
    
    if (finalDiagnosis) {
      diagnosis.finalDiagnosis = finalDiagnosis;
    }
    if (severity) {
      diagnosis.severity = severity;
    }
    if (priority) {
      diagnosis.priority = priority;
    }
    
    await diagnosis.save();

    res.json({
      message: 'Diagnosis status updated successfully',
      diagnosis: diagnosis.getSummary()
    });

  } catch (error) {
    console.error('Update diagnosis status error:', error);
    res.status(500).json({
      error: 'Update failed',
      message: 'Unable to update diagnosis status'
    });
  }
});

// @route   PUT /api/diagnosis/:id/xray
// @desc    Complete X-ray examination
// @access  Private
router.put('/:id/xray', auth, authorize('doctor', 'admin'), [
  body('xrayResults').isString().trim(),
  body('imageUrl').optional().isURL()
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

    const { xrayResults, imageUrl } = req.body;

    const diagnosis = await Diagnosis.findByPk(req.params.id);
    if (!diagnosis) {
      return res.status(404).json({
        error: 'Diagnosis not found',
        message: 'The requested diagnosis does not exist'
      });
    }

    if (!diagnosis.requiresXray) {
      return res.status(400).json({
        error: 'X-ray not required',
        message: 'This diagnosis does not require X-ray examination'
      });
    }

    // Complete X-ray
    await diagnosis.completeXray(xrayResults, imageUrl);

    res.json({
      message: 'X-ray examination completed successfully',
      diagnosis: diagnosis.getSummary()
    });

  } catch (error) {
    console.error('Complete X-ray error:', error);
    res.status(500).json({
      error: 'X-ray completion failed',
      message: 'Unable to complete X-ray examination'
    });
  }
});

// @route   GET /api/diagnosis/statistics
// @desc    Get diagnosis statistics
// @access  Private
router.get('/statistics/overview', auth, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const statistics = await Diagnosis.getStatistics();
    
    res.json({
      statistics: statistics,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Get diagnosis statistics error:', error);
    res.status(500).json({
      error: 'Failed to get statistics',
      message: 'Unable to retrieve diagnosis statistics'
    });
  }
});

// @route   GET /api/diagnosis/pending
// @desc    Get pending diagnoses
// @access  Private
router.get('/pending/list', auth, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const diagnoses = await Diagnosis.findByStatus('pending');
    
    res.json({
      diagnoses: diagnoses,
      total: diagnoses.length
    });

  } catch (error) {
    console.error('Get pending diagnoses error:', error);
    res.status(500).json({
      error: 'Failed to get pending diagnoses',
      message: 'Unable to retrieve pending diagnoses'
    });
  }
});

// @route   GET /api/diagnosis/xray-required
// @desc    Get diagnoses requiring X-ray
// @access  Private
router.get('/xray-required/list', auth, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const diagnoses = await Diagnosis.findRequiringXray();
    
    res.json({
      diagnoses: diagnoses,
      total: diagnoses.length
    });

  } catch (error) {
    console.error('Get X-ray required diagnoses error:', error);
    res.status(500).json({
      error: 'Failed to get X-ray required diagnoses',
      message: 'Unable to retrieve diagnoses requiring X-ray'
    });
  }
});

module.exports = router;
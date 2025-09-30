const express = require('express');
const { body, validationResult } = require('express-validator');
const { Drug, Prescription, DrugAdministration } = require('../models');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/pharmacy/drugs
// @desc    Get all drugs
// @access  Private
router.get('/drugs', auth, async (req, res) => {
  try {
    const { search, category, limit = 10, offset = 0 } = req.query;
    
    let whereClause = {};
    
    // Search functionality
    if (search) {
      whereClause = {
        [require('sequelize').Op.or]: [
          { name: { [require('sequelize').Op.like]: `%${search}%` } },
          { genericName: { [require('sequelize').Op.like]: `%${search}%` } },
          { manufacturer: { [require('sequelize').Op.like]: `%${search}%` } }
        ]
      };
    }
    
    // Filter by category
    if (category) {
      whereClause.category = category;
    }

    const drugs = await Drug.findAndCountAll({
      where: whereClause,
      order: [['name', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      drugs: drugs.rows,
      total: drugs.count,
      page: Math.floor(parseInt(offset) / parseInt(limit)) + 1,
      limit: parseInt(limit),
      totalPages: Math.ceil(drugs.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get drugs error:', error);
    res.status(500).json({
      error: 'Failed to get drugs',
      message: 'Unable to retrieve drugs list'
    });
  }
});

// @route   GET /api/pharmacy/drugs/:id
// @desc    Get specific drug
// @access  Private
router.get('/drugs/:id', auth, async (req, res) => {
  try {
    const drug = await Drug.findByPk(req.params.id);

    if (!drug) {
      return res.status(404).json({
        error: 'Drug not found',
        message: 'The requested drug does not exist'
      });
    }

    res.json(drug);

  } catch (error) {
    console.error('Get drug error:', error);
    res.status(500).json({
      error: 'Failed to get drug',
      message: 'Unable to retrieve drug details'
    });
  }
});

// @route   GET /api/pharmacy/prescriptions
// @desc    Get prescriptions
// @access  Private
router.get('/prescriptions', auth, async (req, res) => {
  try {
    const { patientId, status, limit = 10, offset = 0 } = req.query;
    
    let whereClause = {};
    
    // Filter by patient
    if (patientId) {
      whereClause.patientId = patientId;
    }
    
    // Filter by status
    if (status) {
      whereClause.status = status;
    }

    const prescriptions = await Prescription.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: Drug,
          attributes: ['id', 'name', 'genericName', 'dosage', 'unit']
        },
        { 
          model: require('../models').Diagnosis,
          include: [
            { 
              model: require('../models').Patient,
              include: [{ model: require('../models').User, attributes: ['id', 'firstName', 'lastName'] }]
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      prescriptions: prescriptions.rows,
      total: prescriptions.count,
      page: Math.floor(parseInt(offset) / parseInt(limit)) + 1,
      limit: parseInt(limit),
      totalPages: Math.ceil(prescriptions.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get prescriptions error:', error);
    res.status(500).json({
      error: 'Failed to get prescriptions',
      message: 'Unable to retrieve prescriptions'
    });
  }
});

module.exports = router;

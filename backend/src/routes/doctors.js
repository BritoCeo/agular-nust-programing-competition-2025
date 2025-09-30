const express = require('express');
const { body, validationResult } = require('express-validator');
const { Doctor, User } = require('../models');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/doctors
// @desc    Get all doctors
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { specialization, search, available, limit = 10, offset = 0 } = req.query;
    
    let whereClause = {};
    let userWhereClause = {};
    
    // Filter by specialization
    if (specialization) {
      whereClause.specialization = { [require('sequelize').Op.like]: `%${specialization}%` };
    }
    
    // Filter by availability
    if (available === 'true') {
      whereClause.isAvailable = true;
    }
    
    // Search functionality
    if (search) {
      userWhereClause = {
        [require('sequelize').Op.or]: [
          { firstName: { [require('sequelize').Op.like]: `%${search}%` } },
          { lastName: { [require('sequelize').Op.like]: `%${search}%` } }
        ]
      };
    }

    const doctors = await Doctor.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: User, 
          where: userWhereClause,
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone', 'avatar']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['rating', 'DESC'], ['totalReviews', 'DESC']]
    });

    res.json({
      doctors: doctors.rows,
      total: doctors.count,
      page: Math.floor(parseInt(offset) / parseInt(limit)) + 1,
      limit: parseInt(limit),
      totalPages: Math.ceil(doctors.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({
      error: 'Failed to get doctors',
      message: 'Unable to retrieve doctors list'
    });
  }
});

// @route   GET /api/doctors/:id
// @desc    Get specific doctor
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findByPk(req.params.id, {
      include: [
        { 
          model: User, 
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone', 'avatar', 'bio']
        }
      ]
    });

    if (!doctor) {
      return res.status(404).json({
        error: 'Doctor not found',
        message: 'The requested doctor does not exist'
      });
    }

    res.json(doctor.getFullInfo());

  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({
      error: 'Failed to get doctor',
      message: 'Unable to retrieve doctor details'
    });
  }
});

// @route   GET /api/doctors/specialization/:specialty
// @desc    Get doctors by specialization
// @access  Public
router.get('/specialization/:specialty', async (req, res) => {
  try {
    const doctors = await Doctor.findBySpecialization(req.params.specialty);
    
    res.json({
      doctors: doctors,
      total: doctors.length,
      specialization: req.params.specialty
    });

  } catch (error) {
    console.error('Get doctors by specialization error:', error);
    res.status(500).json({
      error: 'Failed to get doctors',
      message: 'Unable to retrieve doctors by specialization'
    });
  }
});

// @route   GET /api/doctors/top-rated/list
// @desc    Get top rated doctors
// @access  Public
router.get('/top-rated/list', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const doctors = await Doctor.getTopRated(parseInt(limit));
    
    res.json({
      doctors: doctors,
      total: doctors.length
    });

  } catch (error) {
    console.error('Get top rated doctors error:', error);
    res.status(500).json({
      error: 'Failed to get top rated doctors',
      message: 'Unable to retrieve top rated doctors'
    });
  }
});

module.exports = router;

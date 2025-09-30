const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { getDashboardStats, getQuickActions } = require('../controllers/dashboardController');

// Dashboard statistics
router.get('/stats', auth, getDashboardStats);

// Quick actions
router.get('/quick-actions', auth, getQuickActions);

module.exports = router;
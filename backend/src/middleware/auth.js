const jwt = require('jsonwebtoken');
const { User } = require('../models');

const auth = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'No token provided'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mesmtf_secret_key');
    
    // Get user from database
    const user = await User.findByPk(decoded.userId);
    if (!user) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Invalid token - user not found'
      });
    }

    if (!user.is_active) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Account is disabled'
      });
    }

    // Add user info to request
    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
      user: user
    };

    next();

  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Token expired'
      });
    }

    res.status(500).json({
      error: 'Server error',
      message: 'Authentication failed'
    });
  }
};

// Role-based authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Check if user can access specific resource
const canAccess = (resource, action) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Authentication required'
      });
    }

    // Define role permissions
    const permissions = {
      admin: ['*'], // Admin can do everything
      doctor: ['patients:read', 'patients:write', 'diagnosis:read', 'diagnosis:write', 'appointments:read', 'appointments:write', 'treatments:read', 'treatments:write'],
      nurse: ['patients:read', 'diagnosis:read', 'appointments:read', 'treatments:read'],
      pharmacist: ['prescriptions:read', 'prescriptions:write', 'drugs:read', 'drugs:write'],
      receptionist: ['patients:read', 'patients:write', 'appointments:read', 'appointments:write'],
      patient: ['profile:read', 'profile:write', 'diagnosis:read', 'appointments:read', 'appointments:write']
    };

    const userPermissions = permissions[req.user.role] || [];
    const requiredPermission = `${resource}:${action}`;

    if (userPermissions.includes('*') || userPermissions.includes(requiredPermission)) {
      return next();
    }

    res.status(403).json({
      error: 'Access denied',
      message: `You don't have permission to ${action} ${resource}`
    });
  };
};

// Check if user can access their own data or admin
const canAccessOwnData = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Access denied',
      message: 'Authentication required'
    });
  }

  const resourceId = req.params.id || req.params.patientId || req.params.userId;
  const isAdmin = req.user.role === 'admin';
  const isOwnData = resourceId && parseInt(resourceId) === req.user.userId;

  if (isAdmin || isOwnData) {
    return next();
  }

  res.status(403).json({
    error: 'Access denied',
    message: 'You can only access your own data'
  });
};

module.exports = {
  auth,
  authorize,
  canAccess,
  canAccessOwnData
};
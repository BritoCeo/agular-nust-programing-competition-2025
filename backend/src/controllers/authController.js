/**
 * Authentication Controller
 * Handles user registration, login, and authentication
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../utils/database');

const JWT_SECRET = process.env.JWT_SECRET || 'mesmtf_secret_key_2025_competition';

class AuthController {
  
  async register(req, res, next) {
    try {
      const { name, email, password, phone, role = 'patient' } = req.body;
      
      // Check if user already exists
      const [existingUser] = await db.execute(
        'SELECT id FROM users WHERE email = ?',
        [email]
      );
      
      if (existingUser.length > 0) {
        return res.status(400).json({ message: 'User already exists' });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Create user
      const [result] = await db.execute(
        'INSERT INTO users (name, email, password, phone, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
        [name, email, hashedPassword, phone, role]
      );
      
      const userId = result.insertId;
      
      // Create role-specific records
      if (role === 'patient') {
        const patientNumber = `PAT${String(userId).padStart(3, '0')}`;
        await db.execute(
          'INSERT INTO patients (user_id, patient_number, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
          [userId, patientNumber]
        );
      } else if (role === 'doctor') {
        const licenseNumber = `DOC${String(userId).padStart(3, '0')}`;
        await db.execute(
          'INSERT INTO doctors (user_id, license_number, specialization, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())',
          [userId, licenseNumber, 'General Medicine']
        );
      }
      
      // Generate JWT token
      const token = jwt.sign(
        { id: userId, email, role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: { id: userId, name, email, role }
      });
      
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      
      // Find user
      const [users] = await db.execute(
        'SELECT id, name, email, password, role, phone FROM users WHERE email = ? AND is_active = 1',
        [email]
      );
      
      if (users.length === 0) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
      const user = users[0];
      
      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone
        }
      });
      
    } catch (error) {
      next(error);
    }
  }

  async getCurrentUser(req, res, next) {
    try {
      const [users] = await db.execute(
        'SELECT id, name, email, role, phone FROM users WHERE id = ?',
        [req.user.id]
      );
      
      if (users.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      res.json(users[0]);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();

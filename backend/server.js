/**
 * MESMTF Backend Server
 * Medical Expert System for Malaria and Typhoid Fever
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
require('dotenv').config();

const ExpertSystem = require('./src/services/ExpertSystem');

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Mysql344$',
  database: process.env.DB_NAME || 'nust_hackathon',
  port: process.env.DB_PORT || 3306
};

let db;

// Initialize database connection
async function initDatabase() {
  try {
    db = await mysql.createConnection(dbConfig);
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:4200',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'mesmtf_secret_key_2025';

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Role-based authorization middleware
const authorizeRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    
    next();
  };
};

// API Routes

// Authentication Routes
app.post('/api/auth/register', async (req, res) => {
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
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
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
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
});

// Expert System Diagnosis Routes
app.post('/api/diagnosis/analyze', authenticateToken, async (req, res) => {
  try {
    const { symptoms, patientId, additionalInfo } = req.body;
    
    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ message: 'Symptoms array is required' });
    }
    
    // Run expert system analysis
    const expertSystem = new ExpertSystem();
    const analysisResult = await expertSystem.analyze(symptoms);
    
    // Save diagnosis to database
    const [diagnosisResult] = await db.execute(
      `INSERT INTO diagnoses (patient_id, doctor_id, symptoms, diagnosis, confidence_score, 
       treatment_plan, notes, patient_data, analysis_data, status, requires_xray, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        patientId || req.user.id,
        req.user.id,
        JSON.stringify(symptoms),
        analysisResult.probableConditions[0]?.name || 'Unknown',
        analysisResult.confidence,
        JSON.stringify(analysisResult.suggestedTreatments),
        additionalInfo || '',
        JSON.stringify({ symptoms, additionalInfo }),
        JSON.stringify(analysisResult),
        'tentative',
        analysisResult.requiresXray ? 1 : 0
      ]
    );
    
    res.json({
      id: diagnosisResult.insertId,
      ...analysisResult,
      timestamp: new Date()
    });
    
  } catch (error) {
    console.error('Diagnosis analysis error:', error);
    res.status(500).json({ message: 'Diagnosis analysis failed' });
  }
});

// Get available symptoms
app.get('/api/symptoms', async (req, res) => {
  try {
    const expertSystem = new ExpertSystem();
    const symptoms = expertSystem.getAllSymptoms();
    
    res.json(symptoms);
  } catch (error) {
    console.error('Get symptoms error:', error);
    res.status(500).json({ message: 'Failed to fetch symptoms' });
  }
});

// Patient Management Routes
app.get('/api/patients', authenticateToken, authorizeRole(['admin', 'doctor', 'nurse', 'receptionist']), async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT u.id, u.name, u.email, u.phone, u.created_at, p.patient_number, p.blood_type
      FROM users u
      LEFT JOIN patients p ON u.id = p.user_id
      WHERE u.role = 'patient' AND u.is_active = 1
    `;
    
    const params = [];
    
    if (search) {
      query += ` AND (u.name LIKE ? OR u.email LIKE ? OR p.patient_number LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    query += ` ORDER BY u.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));
    
    const [patients] = await db.execute(query, params);
    
    res.json(patients);
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ message: 'Failed to fetch patients' });
  }
});

// Appointment Routes
app.post('/api/appointments', authenticateToken, async (req, res) => {
  try {
    const { doctorId, appointmentDate, appointmentTime, reason, type = 'consultation' } = req.body;
    
    // Generate appointment number
    const appointmentNumber = `APT${Date.now()}`;
    
    const [result] = await db.execute(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_number, appointment_date, 
       appointment_time, reason, type, created_by, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [req.user.id, doctorId, appointmentNumber, appointmentDate, appointmentTime, reason, type, req.user.id]
    );
    
    res.status(201).json({
      message: 'Appointment booked successfully',
      appointmentId: result.insertId,
      appointmentNumber
    });
    
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(500).json({ message: 'Failed to book appointment' });
  }
});

app.get('/api/appointments', authenticateToken, async (req, res) => {
  try {
    const { patientId, doctorId, status } = req.query;
    
    let query = `
      SELECT a.*, u1.name as patient_name, u2.name as doctor_name
      FROM appointments a
      LEFT JOIN users u1 ON a.patient_id = u1.id
      LEFT JOIN users u2 ON a.doctor_id = u2.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (patientId) {
      query += ` AND a.patient_id = ?`;
      params.push(patientId);
    }
    
    if (doctorId) {
      query += ` AND a.doctor_id = ?`;
      params.push(doctorId);
    }
    
    if (status) {
      query += ` AND a.status = ?`;
      params.push(status);
    }
    
    // Role-based filtering
    if (req.user.role === 'patient') {
      query += ` AND a.patient_id = ?`;
      params.push(req.user.id);
    } else if (req.user.role === 'doctor') {
      query += ` AND a.doctor_id = ?`;
      params.push(req.user.id);
    }
    
    query += ` ORDER BY a.appointment_date DESC`;
    
    const [appointments] = await db.execute(query, params);
    
    res.json(appointments);
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ message: 'Failed to fetch appointments' });
  }
});

// Treatment Routes
app.post('/api/treatments', authenticateToken, authorizeRole(['admin', 'doctor']), async (req, res) => {
  try {
    const { patientId, diagnosisId, treatmentPlan, medications, dosageInstructions } = req.body;
    
    const [result] = await db.execute(
      `INSERT INTO treatments (patient_id, doctor_id, diagnosis_id, treatment_plan, 
       medications, dosage_instructions, start_date, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, CURDATE(), NOW(), NOW())`,
      [patientId, req.user.id, diagnosisId, treatmentPlan, medications, dosageInstructions]
    );
    
    res.status(201).json({
      message: 'Treatment plan created successfully',
      treatmentId: result.insertId
    });
    
  } catch (error) {
    console.error('Create treatment error:', error);
    res.status(500).json({ message: 'Failed to create treatment' });
  }
});

// Drug Administration Routes
app.post('/api/drug-administrations', authenticateToken, authorizeRole(['admin', 'pharmacist']), async (req, res) => {
  try {
    const { patientId, treatmentId, pharmacyId, drugName, dosage, frequency, quantityPrescribed } = req.body;
    
    const [result] = await db.execute(
      `INSERT INTO drug_administrations (patient_id, treatment_id, pharmacy_id, drug_name, 
       dosage, frequency, quantity_prescribed, prescription_date, prescribed_by, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE(), ?, NOW(), NOW())`,
      [patientId, treatmentId, pharmacyId, drugName, dosage, frequency, quantityPrescribed, req.user.id]
    );
    
    res.status(201).json({
      message: 'Drug administration recorded successfully',
      administrationId: result.insertId
    });
    
  } catch (error) {
    console.error('Drug administration error:', error);
    res.status(500).json({ message: 'Failed to record drug administration' });
  }
});

// Reports Routes
app.get('/api/reports/diagnosis', authenticateToken, authorizeRole(['admin', 'doctor']), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let query = `
      SELECT d.*, u.name as patient_name, u2.name as doctor_name
      FROM diagnoses d
      LEFT JOIN users u ON d.patient_id = u.id
      LEFT JOIN users u2 ON d.doctor_id = u2.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (startDate) {
      query += ` AND DATE(d.created_at) >= ?`;
      params.push(startDate);
    }
    
    if (endDate) {
      query += ` AND DATE(d.created_at) <= ?`;
      params.push(endDate);
    }
    
    query += ` ORDER BY d.created_at DESC`;
    
    const [diagnoses] = await db.execute(query, params);
    
    res.json(diagnoses);
  } catch (error) {
    console.error('Get diagnosis reports error:', error);
    res.status(500).json({ message: 'Failed to fetch diagnosis reports' });
  }
});

// Dashboard Stats
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const stats = {};
    
    // Get total patients
    const [patientCount] = await db.execute('SELECT COUNT(*) as count FROM users WHERE role = "patient" AND is_active = 1');
    stats.totalPatients = patientCount[0].count;
    
    // Get total appointments
    const [appointmentCount] = await db.execute('SELECT COUNT(*) as count FROM appointments');
    stats.totalAppointments = appointmentCount[0].count;
    
    // Get total diagnoses
    const [diagnosisCount] = await db.execute('SELECT COUNT(*) as count FROM diagnoses');
    stats.totalDiagnoses = diagnosisCount[0].count;
    
    // Get recent diagnoses
    const [recentDiagnoses] = await db.execute(`
      SELECT d.*, u.name as patient_name 
      FROM diagnoses d 
      LEFT JOIN users u ON d.patient_id = u.id 
      ORDER BY d.created_at DESC 
      LIMIT 5
    `);
    stats.recentDiagnoses = recentDiagnoses;
    
    res.json(stats);
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats' });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.statusCode || 500).json({
    message: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
async function startServer() {
  await initDatabase();
  
  app.listen(PORT, () => {
    console.log(`🚀 MESMTF Server running on port ${PORT}`);
    console.log(`📊 Database: ${dbConfig.database}`);
    console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:4200'}`);
  });
}

startServer().catch(console.error);

module.exports = app;

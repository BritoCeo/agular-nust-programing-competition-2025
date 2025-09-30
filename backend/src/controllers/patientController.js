/**
 * Patient Controller
 * Handles patient management operations
 */

const { db } = require('../utils/database');

class PatientController {
  
  async getPatients(req, res, next) {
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
      next(error);
    }
  }

  async getPatientById(req, res, next) {
    try {
      const { id } = req.params;
      
      const [patients] = await db.execute(
        `SELECT u.*, p.patient_number, p.blood_type, p.allergies, p.medical_history
         FROM users u
         LEFT JOIN patients p ON u.id = p.user_id
         WHERE u.id = ? AND u.role = 'patient'`,
        [id]
      );
      
      if (patients.length === 0) {
        return res.status(404).json({ message: 'Patient not found' });
      }
      
      res.json(patients[0]);
    } catch (error) {
      next(error);
    }
  }

  async createPatient(req, res, next) {
    try {
      const { name, email, phone, bloodType, allergies, medicalHistory } = req.body;
      
      // Create user first
      const [userResult] = await db.execute(
        'INSERT INTO users (name, email, phone, role, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())',
        [name, email, phone, 'patient']
      );
      
      const userId = userResult.insertId;
      const patientNumber = `PAT${String(userId).padStart(3, '0')}`;
      
      // Create patient record
      await db.execute(
        `INSERT INTO patients (user_id, patient_number, blood_type, allergies, medical_history, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
        [userId, patientNumber, bloodType, allergies, medicalHistory]
      );
      
      res.status(201).json({
        message: 'Patient created successfully',
        patientId: userId,
        patientNumber
      });
    } catch (error) {
      next(error);
    }
  }

  async updatePatient(req, res, next) {
    try {
      const { id } = req.params;
      const { name, phone, bloodType, allergies, medicalHistory } = req.body;
      
      // Update user information
      await db.execute(
        'UPDATE users SET name = ?, phone = ?, updated_at = NOW() WHERE id = ?',
        [name, phone, id]
      );
      
      // Update patient information
      await db.execute(
        'UPDATE patients SET blood_type = ?, allergies = ?, medical_history = ?, updated_at = NOW() WHERE user_id = ?',
        [bloodType, allergies, medicalHistory, id]
      );
      
      res.json({ message: 'Patient updated successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PatientController();

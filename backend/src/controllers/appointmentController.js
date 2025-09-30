/**
 * Appointment Controller
 * Handles appointment booking and management
 */

const { db } = require('../utils/database');

class AppointmentController {
  
  async createAppointment(req, res, next) {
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
      next(error);
    }
  }

  async getAppointments(req, res, next) {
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
      next(error);
    }
  }

  async getAppointmentById(req, res, next) {
    try {
      const { id } = req.params;
      
      const [appointments] = await db.execute(
        `SELECT a.*, u1.name as patient_name, u2.name as doctor_name
         FROM appointments a
         LEFT JOIN users u1 ON a.patient_id = u1.id
         LEFT JOIN users u2 ON a.doctor_id = u2.id
         WHERE a.id = ?`,
        [id]
      );
      
      if (appointments.length === 0) {
        return res.status(404).json({ message: 'Appointment not found' });
      }
      
      res.json(appointments[0]);
    } catch (error) {
      next(error);
    }
  }

  async updateAppointmentStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;
      
      await db.execute(
        'UPDATE appointments SET status = ?, notes = ?, updated_at = NOW() WHERE id = ?',
        [status, notes, id]
      );
      
      res.json({ message: 'Appointment status updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  async cancelAppointment(req, res, next) {
    try {
      const { id } = req.params;
      const { cancellationReason } = req.body;
      
      await db.execute(
        'UPDATE appointments SET status = ?, cancellation_reason = ?, updated_at = NOW() WHERE id = ?',
        ['cancelled', cancellationReason, id]
      );
      
      res.json({ message: 'Appointment cancelled successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AppointmentController();

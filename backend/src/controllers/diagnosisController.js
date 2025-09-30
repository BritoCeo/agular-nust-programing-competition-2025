/**
 * Diagnosis Controller
 * Handles AI diagnosis and expert system operations
 */

const ExpertSystem = require('../services/ExpertSystem');
const { db } = require('../utils/database');

class DiagnosisController {
  
  async analyzeSymptoms(req, res, next) {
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
      next(error);
    }
  }

  async getSymptoms(req, res, next) {
    try {
      const expertSystem = new ExpertSystem();
      const symptoms = expertSystem.getAllSymptoms();
      
      res.json(symptoms);
    } catch (error) {
      next(error);
    }
  }

  async getDiagnosisHistory(req, res, next) {
    try {
      const { patientId } = req.params;
      
      const [diagnoses] = await db.execute(
        `SELECT d.*, u.name as patient_name, u2.name as doctor_name
         FROM diagnoses d
         LEFT JOIN users u ON d.patient_id = u.id
         LEFT JOIN users u2 ON d.doctor_id = u2.id
         WHERE d.patient_id = ?
         ORDER BY d.created_at DESC`,
        [patientId]
      );
      
      res.json(diagnoses);
    } catch (error) {
      next(error);
    }
  }

  async getDiagnosisById(req, res, next) {
    try {
      const { id } = req.params;
      
      const [diagnoses] = await db.execute(
        `SELECT d.*, u.name as patient_name, u2.name as doctor_name
         FROM diagnoses d
         LEFT JOIN users u ON d.patient_id = u.id
         LEFT JOIN users u2 ON d.doctor_id = u2.id
         WHERE d.id = ?`,
        [id]
      );
      
      if (diagnoses.length === 0) {
        return res.status(404).json({ message: 'Diagnosis not found' });
      }
      
      res.json(diagnoses[0]);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DiagnosisController();

const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Create Sequelize instance
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    pool: dbConfig.pool,
    define: dbConfig.define
  }
);

// Import models
const User = require('./User')(sequelize);
const Patient = require('./Patient')(sequelize);
const Doctor = require('./Doctor')(sequelize);
const Appointment = require('./Appointment')(sequelize);
const Diagnosis = require('./Diagnosis')(sequelize);
const Symptom = require('./Symptom')(sequelize);
const Treatment = require('./Treatment')(sequelize);
const Drug = require('./Drug')(sequelize);
const Prescription = require('./Prescription')(sequelize);
const DrugAdministration = require('./DrugAdministration')(sequelize);
const AuditLog = require('./AuditLog')(sequelize);
const ExpertSystemRule = require('./ExpertSystemRule')(sequelize);
const Disease = require('./Disease')(sequelize);
const Pharmacy = require('./Pharmacy')(sequelize);
const Report = require('./Report')(sequelize);
const MedicalRecord = require('./MedicalRecord')(sequelize);
const Role = require('./Role')(sequelize);
const Permission = require('./Permission')(sequelize);

// Define associations
// User associations
User.hasOne(Patient, { foreignKey: 'userId', onDelete: 'CASCADE' });
Patient.belongsTo(User, { foreignKey: 'userId' });

User.hasOne(Doctor, { foreignKey: 'userId', onDelete: 'CASCADE' });
Doctor.belongsTo(User, { foreignKey: 'userId' });

// Patient associations
Patient.hasMany(Appointment, { foreignKey: 'patient_id', onDelete: 'CASCADE' });
Appointment.belongsTo(Patient, { foreignKey: 'patient_id' });

Patient.hasMany(Diagnosis, { foreignKey: 'patient_id', onDelete: 'CASCADE' });
Diagnosis.belongsTo(Patient, { foreignKey: 'patient_id' });

Patient.hasMany(MedicalRecord, { foreignKey: 'patient_id', onDelete: 'CASCADE' });
MedicalRecord.belongsTo(Patient, { foreignKey: 'patient_id' });

// Doctor associations
Doctor.hasMany(Appointment, { foreignKey: 'doctor_id', onDelete: 'CASCADE' });
Appointment.belongsTo(Doctor, { foreignKey: 'doctor_id' });

Doctor.hasMany(Diagnosis, { foreignKey: 'doctor_id', onDelete: 'SET NULL' });
Diagnosis.belongsTo(Doctor, { foreignKey: 'doctor_id' });

Doctor.hasMany(Treatment, { foreignKey: 'doctor_id', onDelete: 'SET NULL' });
Treatment.belongsTo(Doctor, { foreignKey: 'doctor_id' });

// Diagnosis associations
Diagnosis.hasMany(Treatment, { foreignKey: 'diagnosis_id', onDelete: 'CASCADE' });
Treatment.belongsTo(Diagnosis, { foreignKey: 'diagnosis_id' });

Diagnosis.hasMany(Prescription, { foreignKey: 'diagnosis_id', onDelete: 'CASCADE' });
Prescription.belongsTo(Diagnosis, { foreignKey: 'diagnosis_id' });

// Treatment associations
Treatment.hasMany(DrugAdministration, { foreignKey: 'treatment_id', onDelete: 'CASCADE' });
DrugAdministration.belongsTo(Treatment, { foreignKey: 'treatment_id' });

// Drug associations
Drug.hasMany(Prescription, { foreignKey: 'drug_id', onDelete: 'RESTRICT' });
Prescription.belongsTo(Drug, { foreignKey: 'drug_id' });

Drug.hasMany(DrugAdministration, { foreignKey: 'drug_id', onDelete: 'RESTRICT' });
DrugAdministration.belongsTo(Drug, { foreignKey: 'drug_id' });

// Disease associations
Disease.hasMany(ExpertSystemRule, { foreignKey: 'disease_id', onDelete: 'CASCADE' });
ExpertSystemRule.belongsTo(Disease, { foreignKey: 'disease_id' });

// Role and Permission associations
Role.belongsToMany(Permission, { through: 'RolePermissions', foreignKey: 'roleId' });
Permission.belongsToMany(Role, { through: 'RolePermissions', foreignKey: 'permissionId' });

// User-Role association removed - using specialization field instead

// Export models and sequelize instance
module.exports = {
  sequelize,
  User,
  Patient,
  Doctor,
  Appointment,
  Diagnosis,
  Symptom,
  Treatment,
  Drug,
  Prescription,
  DrugAdministration,
  AuditLog,
  ExpertSystemRule,
  Disease,
  Pharmacy,
  Report,
  MedicalRecord,
  Role,
  Permission
};

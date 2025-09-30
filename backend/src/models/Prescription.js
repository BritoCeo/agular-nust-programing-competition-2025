const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Prescription = sequelize.define('Prescription', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    diagnosisId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Diagnoses',
        key: 'id'
      }
    },
    drugId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Drugs',
        key: 'id'
      }
    },
    dosage: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    frequency: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    duration: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    instructions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('pending', 'dispensed', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending'
    }
  }, {
    tableName: 'prescriptions',
    timestamps: true,
    paranoid: false
  });

  return Prescription;
};

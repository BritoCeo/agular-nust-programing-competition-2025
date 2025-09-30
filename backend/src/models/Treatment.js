const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Treatment = sequelize.define('Treatment', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true
    },
    patient_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    doctor_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    diagnosis_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'diagnoses',
        key: 'id'
      }
    },
    treatment_plan: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    medications: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    dosage_instructions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    lifestyle_recommendations: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    follow_up_instructions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    end_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'discontinued', 'modified'),
      allowNull: false,
      defaultValue: 'active'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'treatments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: false
  });

  return Treatment;
};

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Diagnosis = sequelize.define('Diagnosis', {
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
    symptoms: {
      type: DataTypes.JSON,
      allowNull: true
    },
    diagnosis: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    confidence_score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    treatment_plan: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    patient_data: {
      type: DataTypes.JSON,
      allowNull: true
    },
    analysis_data: {
      type: DataTypes.JSON,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('tentative', 'confirmed', 'rejected'),
      allowNull: false,
      defaultValue: 'tentative'
    }
  }, {
    tableName: 'diagnoses',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: false
  });

  // Instance methods
  Diagnosis.prototype.getSummary = function() {
    return {
      id: this.id,
      patient_id: this.patient_id,
      doctor_id: this.doctor_id,
      confidence: this.confidence_score,
      diagnosis: this.diagnosis,
      status: this.status,
      createdAt: this.created_at,
      updatedAt: this.updated_at
    };
  };

  Diagnosis.prototype.updateStatus = async function(newStatus, doctorNotes = null) {
    this.status = newStatus;
    if (doctorNotes) {
      this.notes = doctorNotes;
    }
    await this.save();
    return this;
  };

  // Class methods
  Diagnosis.findByPatient = function(patientId) {
    return this.findAll({
      where: { patient_id: patientId },
      order: [['created_at', 'DESC']]
    });
  };

  Diagnosis.findByDoctor = function(doctorId) {
    return this.findAll({
      where: { doctor_id: doctorId },
      order: [['created_at', 'DESC']]
    });
  };

  Diagnosis.findByStatus = function(status) {
    return this.findAll({
      where: { status },
      order: [['created_at', 'DESC']]
    });
  };

  Diagnosis.getStatistics = async function() {
    const total = await this.count();
    const byStatus = await this.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    return {
      total,
      byStatus: byStatus.reduce((acc, item) => {
        acc[item.status] = parseInt(item.dataValues.count);
        return acc;
      }, {})
    };
  };

  return Diagnosis;
};

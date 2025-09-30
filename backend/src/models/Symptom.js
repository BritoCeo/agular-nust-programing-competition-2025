const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Symptom = sequelize.define('Symptom', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    category: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    severity_level: {
      type: DataTypes.ENUM('mild', 'moderate', 'severe', 'critical'),
      allowNull: false,
      defaultValue: 'moderate'
    },
    is_common: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    symptom_strength: {
      type: DataTypes.ENUM('very_strong', 'strong', 'weak', 'very_weak'),
      allowNull: false,
      defaultValue: 'weak'
    },
    requires_xray: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    disease_association: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    related_symptoms: {
      type: DataTypes.JSON,
      allowNull: true
    }
  }, {
    tableName: 'symptoms',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: false
  });

  return Symptom;
};

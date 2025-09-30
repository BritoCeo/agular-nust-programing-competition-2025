const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Drug = sequelize.define('Drug', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    generic_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    drug_code: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true
    },
    category: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    dosage_form: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    strength: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    indications: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    contraindications: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    side_effects: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    interactions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    storage_conditions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    administration_route: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    dosage_adult: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    dosage_child: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    dosage_elderly: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    treatment_duration: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    tableName: 'drugs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: false
  });

  return Drug;
};

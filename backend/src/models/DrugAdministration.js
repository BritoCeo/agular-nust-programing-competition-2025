const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const DrugAdministration = sequelize.define('DrugAdministration', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    treatmentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Treatments',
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
    administeredDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    dosage: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'drug_administrations',
    timestamps: true,
    paranoid: false
  });

  return DrugAdministration;
};

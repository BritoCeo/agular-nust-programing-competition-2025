const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ExpertSystemRule = sequelize.define('ExpertSystemRule', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    diseaseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Diseases',
        key: 'id'
      }
    },
    ruleName: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    conditions: {
      type: DataTypes.JSON,
      allowNull: false
    },
    conclusion: {
      type: DataTypes.JSON,
      allowNull: false
    },
    priority: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    tableName: 'expert_system_rules',
    timestamps: true,
    paranoid: false
  });

  return ExpertSystemRule;
};

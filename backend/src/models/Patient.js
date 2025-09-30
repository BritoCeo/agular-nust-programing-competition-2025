const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Patient = sequelize.define('Patient', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    patientNumber: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    bloodType: {
      type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
      allowNull: true
    },
    emergencyContact: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    emergencyPhone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    medicalHistory: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    allergies: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    currentMedications: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    insuranceProvider: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    insuranceNumber: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    preferredLanguage: {
      type: DataTypes.STRING(10),
      allowNull: true,
      defaultValue: 'en'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    tableName: 'patients',
    timestamps: true,
    paranoid: false,
    hooks: {
      beforeCreate: (patient) => {
        if (!patient.patientNumber) {
          // Generate patient number: PAT + timestamp + random 3 digits
          const timestamp = Date.now().toString().slice(-6);
          const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
          patient.patientNumber = `PAT${timestamp}${random}`;
        }
      }
    }
  });

  // Instance methods
  Patient.prototype.getAge = function() {
    if (!this.dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  Patient.prototype.getFullInfo = function() {
    return {
      id: this.id,
      patientNumber: this.patientNumber,
      name: this.User ? this.User.getFullName() : null,
      email: this.User ? this.User.email : null,
      phone: this.User ? this.User.phone : null,
      bloodType: this.bloodType,
      age: this.getAge(),
      gender: this.User ? this.User.gender : null,
      emergencyContact: this.emergencyContact,
      emergencyPhone: this.emergencyPhone,
      medicalHistory: this.medicalHistory,
      allergies: this.allergies,
      currentMedications: this.currentMedications,
      insuranceProvider: this.insuranceProvider,
      insuranceNumber: this.insuranceNumber,
      preferredLanguage: this.preferredLanguage,
      isActive: this.isActive,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  };

  // Class methods
  Patient.findByPatientNumber = function(patientNumber) {
    return this.findOne({ 
      where: { patientNumber },
      include: ['User']
    });
  };

  Patient.findActivePatients = function() {
    return this.findAll({ 
      where: { isActive: true },
      include: ['User']
    });
  };

  Patient.searchPatients = function(searchTerm) {
    return this.findAll({
      include: [{
        model: sequelize.models.User,
        where: {
          [sequelize.Op.or]: [
            { firstName: { [sequelize.Op.like]: `%${searchTerm}%` } },
            { lastName: { [sequelize.Op.like]: `%${searchTerm}%` } },
            { email: { [sequelize.Op.like]: `%${searchTerm}%` } }
          ]
        }
      }]
    });
  };

  return Patient;
};

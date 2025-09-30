const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Doctor = sequelize.define('Doctor', {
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
    licenseNumber: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    specialization: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    experience: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 50
      }
    },
    qualifications: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    consultationFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0.00
    },
    availability: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        monday: { start: '09:00', end: '17:00', available: true },
        tuesday: { start: '09:00', end: '17:00', available: true },
        wednesday: { start: '09:00', end: '17:00', available: true },
        thursday: { start: '09:00', end: '17:00', available: true },
        friday: { start: '09:00', end: '17:00', available: true },
        saturday: { start: '09:00', end: '13:00', available: false },
        sunday: { start: '09:00', end: '13:00', available: false }
      }
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      defaultValue: 0.00,
      validate: {
        min: 0.00,
        max: 5.00
      }
    },
    totalReviews: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    isAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    department: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    hospitalAffiliation: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    languages: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: ['English']
    },
    certifications: {
      type: DataTypes.JSON,
      allowNull: true
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    verificationDate: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'doctors',
    timestamps: true,
    paranoid: false
  });

  // Instance methods
  Doctor.prototype.getFullInfo = function() {
    return {
      id: this.id,
      licenseNumber: this.licenseNumber,
      name: this.User ? this.User.getFullName() : null,
      email: this.User ? this.User.email : null,
      phone: this.User ? this.User.phone : null,
      specialization: this.specialization,
      experience: this.experience,
      qualifications: this.qualifications,
      bio: this.bio,
      consultationFee: this.consultationFee,
      availability: this.availability,
      rating: this.rating,
      totalReviews: this.totalReviews,
      isAvailable: this.isAvailable,
      department: this.department,
      hospitalAffiliation: this.hospitalAffiliation,
      languages: this.languages,
      certifications: this.certifications,
      isVerified: this.isVerified,
      verificationDate: this.verificationDate,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  };

  Doctor.prototype.updateRating = async function(newRating) {
    const totalRating = (this.rating * this.totalReviews) + newRating;
    this.totalReviews += 1;
    this.rating = totalRating / this.totalReviews;
    await this.save();
    return this.rating;
  };

  Doctor.prototype.isAvailableAt = function(date, time) {
    if (!this.isAvailable) return false;
    
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'lowercase' });
    const dayAvailability = this.availability[dayOfWeek];
    
    if (!dayAvailability || !dayAvailability.available) return false;
    
    const requestedTime = time.split(':').map(Number);
    const startTime = dayAvailability.start.split(':').map(Number);
    const endTime = dayAvailability.end.split(':').map(Number);
    
    const requestedMinutes = requestedTime[0] * 60 + requestedTime[1];
    const startMinutes = startTime[0] * 60 + startTime[1];
    const endMinutes = endTime[0] * 60 + endTime[1];
    
    return requestedMinutes >= startMinutes && requestedMinutes <= endMinutes;
  };

  // Class methods
  Doctor.findBySpecialization = function(specialization) {
    return this.findAll({
      where: { 
        specialization: { [sequelize.Op.like]: `%${specialization}%` },
        isAvailable: true
      },
      include: ['User']
    });
  };

  Doctor.findAvailableDoctors = function() {
    return this.findAll({
      where: { isAvailable: true },
      include: ['User'],
      order: [['rating', 'DESC']]
    });
  };

  Doctor.searchDoctors = function(searchTerm) {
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
      }],
      where: {
        [sequelize.Op.or]: [
          { specialization: { [sequelize.Op.like]: `%${searchTerm}%` } },
          { department: { [sequelize.Op.like]: `%${searchTerm}%` } }
        ]
      }
    });
  };

  Doctor.getTopRated = function(limit = 10) {
    return this.findAll({
      where: { isAvailable: true },
      include: ['User'],
      order: [['rating', 'DESC'], ['totalReviews', 'DESC']],
      limit
    });
  };

  return Doctor;
};

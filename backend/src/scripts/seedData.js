const { User, Diagnosis, Appointment, Treatment, Drug, Symptom, Disease } = require('../models');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    console.log('🌱 Starting comprehensive data seeding...');

    // Clear existing data first (except users)
    console.log('🧹 Clearing existing data...');
    await Diagnosis.destroy({ where: {} });
    await Appointment.destroy({ where: {} });
    await Treatment.destroy({ where: {} });
    await Symptom.destroy({ where: {} });
    await Disease.destroy({ where: {} });

    // Get existing users or create new ones
    console.log('👥 Handling users...');
    let users = await User.findAll();
    
    if (users.length === 0) {
      console.log('👥 Creating new users...');
      users = await User.bulkCreate([
        {
          name: 'Dr. Sarah Johnson',
          email: 'sarah.johnson@mesmtf.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+1234567890',
          specialization: 'Infectious Disease',
          medical_license_number: 'MD123456',
          is_active: true
        },
        {
          name: 'Dr. Michael Brown',
          email: 'michael.brown@mesmtf.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+1234567891',
          specialization: 'Internal Medicine',
          medical_license_number: 'MD123457',
          is_active: true
        },
        {
          name: 'Dr. Emily Davis',
          email: 'emily.davis@mesmtf.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+1234567892',
          specialization: 'Emergency Medicine',
          medical_license_number: 'MD123458',
          is_active: true
        },
        {
          name: 'John Doe',
          email: 'john.doe@patient.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+1234567893',
          specialization: null,
          is_active: true,
          date_of_birth: '1990-01-15',
          gender: 'male'
        },
        {
          name: 'Jane Smith',
          email: 'jane.smith@patient.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+1234567894',
          specialization: null,
          is_active: true,
          date_of_birth: '1985-05-20',
          gender: 'female'
        },
        {
          name: 'Bob Wilson',
          email: 'bob.wilson@patient.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+1234567895',
          specialization: null,
          is_active: true,
          date_of_birth: '1978-12-10',
          gender: 'male'
        },
        {
          name: 'Alice Johnson',
          email: 'alice.johnson@patient.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+1234567896',
          specialization: null,
          is_active: true,
          date_of_birth: '1992-08-25',
          gender: 'female'
        },
        {
          name: 'Admin User',
          email: 'admin@mesmtf.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+1234567897',
          specialization: 'Administration',
          is_active: true
        }
      ], { individualHooks: true });
      console.log('✅ Users created:', users.length);
    } else {
      console.log('👥 Using existing users:', users.length);
    }

    // Find doctors and patients
    const doctors = users.filter(user => user.specialization && user.specialization !== 'Administration');
    const patients = users.filter(user => !user.specialization);
    const admin = users.find(user => user.specialization === 'Administration');

    // Create sample diseases
    console.log('🦠 Creating diseases...');
    const diseases = await Disease.bulkCreate([
      {
        name: 'Malaria',
        description: 'A mosquito-borne infectious disease caused by parasites',
        icd10_code: 'B50',
        category: 'Infectious Disease',
        symptoms: 'Fever, chills, headache, fatigue, muscle pain',
        treatment_guidelines: 'Artemether-lumefantrine, Artesunate',
        prevention_measures: 'Mosquito nets, insect repellent, antimalarial drugs',
        requires_xray: false,
        is_contagious: true,
        is_active: true
      },
      {
        name: 'Typhoid Fever',
        description: 'A bacterial infection caused by Salmonella typhi',
        icd10_code: 'A01',
        category: 'Infectious Disease',
        symptoms: 'High fever, headache, abdominal pain, diarrhea, rash',
        treatment_guidelines: 'Ciprofloxacin, Azithromycin, Ceftriaxone',
        prevention_measures: 'Vaccination, safe food and water, hygiene',
        requires_xray: false,
        is_contagious: true,
        is_active: true
      },
      {
        name: 'Combined Malaria-Typhoid',
        description: 'Co-infection of both malaria and typhoid fever',
        icd10_code: 'B50+A01',
        category: 'Infectious Disease',
        symptoms: 'Severe fever, headache, abdominal pain, fatigue, chills',
        treatment_guidelines: 'Combined antimalarial and antibiotic therapy',
        prevention_measures: 'Comprehensive prevention for both diseases',
        requires_xray: true,
        is_contagious: true,
        is_active: true
      }
    ]);
    console.log('✅ Diseases created:', diseases.length);

    // Create sample symptoms
    console.log('🩺 Creating symptoms...');
    const symptoms = await Symptom.bulkCreate([
      // Malaria symptoms
      { 
        name: 'Fever', 
        category: 'General', 
        severity_level: 'severe', 
        symptom_strength: 'very_strong',
        is_common: true,
        requires_xray: false,
        disease_association: 'Malaria'
      },
      { 
        name: 'Chills', 
        category: 'General', 
        severity_level: 'severe', 
        symptom_strength: 'very_strong',
        is_common: true,
        requires_xray: false,
        disease_association: 'Malaria'
      },
      { 
        name: 'Headache', 
        category: 'Neurological', 
        severity_level: 'moderate', 
        symptom_strength: 'strong',
        is_common: true,
        requires_xray: false,
        disease_association: 'Malaria,Typhoid'
      },
      { 
        name: 'Fatigue', 
        category: 'General', 
        severity_level: 'moderate', 
        symptom_strength: 'strong',
        is_common: true,
        requires_xray: false,
        disease_association: 'Malaria,Typhoid'
      },
      { 
        name: 'Muscle Pain', 
        category: 'Musculoskeletal', 
        severity_level: 'moderate', 
        symptom_strength: 'weak',
        is_common: false,
        requires_xray: false,
        disease_association: 'Malaria'
      },
      { 
        name: 'Nausea', 
        category: 'Gastrointestinal', 
        severity_level: 'moderate', 
        symptom_strength: 'weak',
        is_common: false,
        requires_xray: false,
        disease_association: 'Malaria,Typhoid'
      },
      { 
        name: 'Vomiting', 
        category: 'Gastrointestinal', 
        severity_level: 'moderate', 
        symptom_strength: 'weak',
        is_common: false,
        requires_xray: false,
        disease_association: 'Malaria,Typhoid'
      },
      { 
        name: 'Sweating', 
        category: 'General', 
        severity_level: 'mild', 
        symptom_strength: 'very_weak',
        is_common: false,
        requires_xray: false,
        disease_association: 'Malaria'
      },
      
      // Typhoid symptoms
      { 
        name: 'High Fever', 
        category: 'General', 
        severity_level: 'severe', 
        symptom_strength: 'very_strong',
        is_common: true,
        requires_xray: false,
        disease_association: 'Typhoid'
      },
      { 
        name: 'Abdominal Pain', 
        category: 'Gastrointestinal', 
        severity_level: 'severe', 
        symptom_strength: 'very_strong',
        is_common: true,
        requires_xray: false,
        disease_association: 'Typhoid'
      },
      { 
        name: 'Diarrhea', 
        category: 'Gastrointestinal', 
        severity_level: 'severe', 
        symptom_strength: 'strong',
        is_common: true,
        requires_xray: false,
        disease_association: 'Typhoid'
      },
      { 
        name: 'Constipation', 
        category: 'Gastrointestinal', 
        severity_level: 'moderate', 
        symptom_strength: 'weak',
        is_common: false,
        requires_xray: false,
        disease_association: 'Typhoid'
      },
      { 
        name: 'Rose Spots', 
        category: 'Dermatological', 
        severity_level: 'moderate', 
        symptom_strength: 'strong',
        is_common: false,
        requires_xray: false,
        disease_association: 'Typhoid'
      },
      { 
        name: 'Loss of Appetite', 
        category: 'Gastrointestinal', 
        severity_level: 'moderate', 
        symptom_strength: 'weak',
        is_common: false,
        requires_xray: false,
        disease_association: 'Typhoid'
      },
      { 
        name: 'Weakness', 
        category: 'General', 
        severity_level: 'moderate', 
        symptom_strength: 'weak',
        is_common: false,
        requires_xray: false,
        disease_association: 'Typhoid'
      },
      { 
        name: 'Cough', 
        category: 'Respiratory', 
        severity_level: 'mild', 
        symptom_strength: 'very_weak',
        is_common: false,
        requires_xray: false,
        disease_association: 'Typhoid'
      }
    ]);
    console.log('✅ Symptoms created:', symptoms.length);

    // Create sample diagnoses
    console.log('🔬 Creating diagnoses...');
    const diagnoses = [];
    
    // Create diagnoses for each patient
    for (let i = 0; i < Math.min(patients.length, 5); i++) {
      const patient = patients[i];
      const doctor = doctors[i % doctors.length];
      const disease = diseases[i % diseases.length];
      
      const diagnosis = await Diagnosis.create({
        patient_id: patient.id,
        doctor_id: doctor.id,
        symptoms: symptoms.slice(0, 3 + Math.floor(Math.random() * 3)).map(s => s.name),
        diagnosis: disease.name,
        confidence_score: 75 + Math.floor(Math.random() * 20),
        notes: `Patient presented with ${disease.name} symptoms. Treatment plan initiated.`,
        status: 'confirmed',
        patient_data: {
          age: 25 + Math.floor(Math.random() * 50),
          gender: patient.gender || 'male',
          weight: 60 + Math.floor(Math.random() * 40)
        },
        analysis_data: {
          expert_system_confidence: 85 + Math.floor(Math.random() * 10),
          symptoms_matched: symptoms.slice(0, 3 + Math.floor(Math.random() * 3)).length,
          total_symptoms: symptoms.length
        }
      });
      
      diagnoses.push(diagnosis);
    }
    console.log('✅ Diagnoses created:', diagnoses.length);

    // Create sample appointments
    console.log('📅 Creating appointments...');
    const appointments = [];
    
    for (let i = 0; i < Math.min(patients.length, 8); i++) {
      const patient = patients[i % patients.length];
      const doctor = doctors[i % doctors.length];
      const appointmentDate = new Date();
      appointmentDate.setDate(appointmentDate.getDate() + Math.floor(Math.random() * 14)); // Next 14 days
      
      const appointment = await Appointment.create({
        patient_id: patient.id,
        doctor_id: doctor.id,
        appointment_number: `APT-${Date.now()}-${i}`,
        appointment_date: appointmentDate,
        appointment_time: appointmentDate,
        duration_minutes: 30,
        status: ['scheduled', 'completed', 'cancelled'][Math.floor(Math.random() * 3)],
        type: ['consultation', 'follow_up', 'emergency', 'routine_checkup'][Math.floor(Math.random() * 4)],
        reason: 'Follow-up consultation',
        notes: 'Regular check-up appointment',
        created_by: admin.id
      });
      
      appointments.push(appointment);
    }
    console.log('✅ Appointments created:', appointments.length);

    // Create sample treatments
    console.log('💊 Creating treatments...');
    const treatments = [];
    
    for (let i = 0; i < Math.min(diagnoses.length, 3); i++) {
      const diagnosis = diagnoses[i];
      
      const treatment = await Treatment.create({
        patient_id: diagnosis.patient_id,
        doctor_id: diagnosis.doctor_id,
        diagnosis_id: diagnosis.id,
        treatment_plan: 'Comprehensive treatment plan including medication and lifestyle changes',
        medications: 'Artemether-lumefantrine, Paracetamol',
        dosage_instructions: 'Take with food, twice daily for 3 days',
        lifestyle_recommendations: 'Rest, adequate hydration, mosquito net use',
        follow_up_instructions: 'Follow up in 7 days, monitor symptoms',
        start_date: new Date(),
        end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        status: 'active',
        notes: 'Initial treatment plan based on expert system diagnosis'
      });
      
      treatments.push(treatment);
    }
    console.log('✅ Treatments created:', treatments.length);

    // Create sample drugs
    console.log('💉 Creating drugs...');
    const drugs = await Drug.bulkCreate([
      {
        name: 'Artemether-Lumefantrine',
        generic_name: 'Coartem',
        drug_code: 'ART-LUM-001',
        category: 'Antimalarial',
        dosage_form: 'Tablet',
        strength: '80mg/480mg',
        indications: 'First-line treatment for uncomplicated malaria',
        contraindications: 'Pregnancy, severe liver disease',
        side_effects: 'Nausea, dizziness, headache',
        storage_conditions: 'Store below 30°C',
        administration_route: 'Oral',
        dosage_adult: '4 tablets twice daily for 3 days',
        treatment_duration: '3 days',
        is_active: true
      },
      {
        name: 'Ciprofloxacin',
        generic_name: 'Cipro',
        drug_code: 'CIP-001',
        category: 'Antibiotic',
        dosage_form: 'Tablet',
        strength: '500mg',
        indications: 'Broad-spectrum antibiotic for typhoid fever',
        contraindications: 'Tendon disorders, pregnancy',
        side_effects: 'Nausea, diarrhea, headache',
        storage_conditions: 'Room temperature',
        administration_route: 'Oral',
        dosage_adult: '500mg twice daily for 7-14 days',
        treatment_duration: '7-14 days',
        is_active: true
      },
      {
        name: 'Paracetamol',
        generic_name: 'Acetaminophen',
        drug_code: 'PAR-001',
        category: 'Analgesic',
        dosage_form: 'Tablet',
        strength: '500mg',
        indications: 'Pain reliever and fever reducer',
        contraindications: 'Liver disease, alcohol abuse',
        side_effects: 'Rare liver damage with overdose',
        storage_conditions: 'Room temperature',
        administration_route: 'Oral',
        dosage_adult: '500-1000mg every 4-6 hours',
        treatment_duration: 'As needed',
        is_active: true
      }
    ]);
    console.log('✅ Drugs created:', drugs.length);

    console.log('🎉 Comprehensive data seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   👥 Users: ${users.length}`);
    console.log(`   🦠 Diseases: ${diseases.length}`);
    console.log(`   🩺 Symptoms: ${symptoms.length}`);
    console.log(`   🔬 Diagnoses: ${diagnoses.length}`);
    console.log(`   📅 Appointments: ${appointments.length}`);
    console.log(`   💊 Treatments: ${treatments.length}`);
    console.log(`   💉 Drugs: ${drugs.length}`);

  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  }
};

module.exports = seedData;
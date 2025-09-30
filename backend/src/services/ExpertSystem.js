class ExpertSystem {
  constructor() {
    this.rules = this.initializeRules();
    this.symptoms = this.initializeSymptoms();
  }
  
  initializeSymptoms() {
    return {
      malaria: {
        veryStrong: [
          { id: 'abdominal_pain', name: 'Abdominal Pain', weight: 0.4 },
          { id: 'vomiting', name: 'Vomiting', weight: 0.4 },
          { id: 'sore_throat', name: 'Sore Throat', weight: 0.4 }
        ],
        strong: [
          { id: 'headache', name: 'Headache', weight: 0.3 },
          { id: 'fatigue', name: 'Fatigue', weight: 0.3 },
          { id: 'cough', name: 'Cough', weight: 0.3 },
          { id: 'constipation', name: 'Constipation', weight: 0.3 }
        ],
        weak: [
          { id: 'chest_pain', name: 'Chest Pain', weight: 0.2 },
          { id: 'back_pain', name: 'Back Pain', weight: 0.2 },
          { id: 'muscle_pain', name: 'Muscle Pain', weight: 0.2 }
        ],
        veryWeak: [
          { id: 'diarrhea', name: 'Diarrhea', weight: 0.1 },
          { id: 'sweating', name: 'Sweating', weight: 0.1 },
          { id: 'rash', name: 'Rash', weight: 0.1 },
          { id: 'loss_of_appetite', name: 'Loss of Appetite', weight: 0.1 }
        ]
      },
      typhoid: {
        veryStrong: [
          { id: 'abdominal_pain', name: 'Abdominal Pain', weight: 0.4 },
          { id: 'stomach_issues', name: 'Stomach Issues', weight: 0.4 }
        ],
        strong: [
          { id: 'headache', name: 'Headache', weight: 0.3 },
          { id: 'persistent_high_fever', name: 'Persistent High Fever', weight: 0.3 }
        ],
        weak: [
          { id: 'weakness', name: 'Weakness', weight: 0.2 },
          { id: 'tiredness', name: 'Tiredness', weight: 0.2 }
        ],
        veryWeak: [
          { id: 'rash', name: 'Rash', weight: 0.1 },
          { id: 'loss_of_appetite', name: 'Loss of Appetite', weight: 0.1 }
        ]
      }
    };
  }
  
  initializeRules() {
    return [
      {
        id: 'malaria_rule_1',
        condition: (symptoms) => this.hasVeryStrongSymptoms(symptoms, 'malaria'),
        conclusion: { disease: 'malaria', confidence: 0.8, requiresXray: true },
        treatment: ['Artemether-lumefantrine', 'Artesunate', 'Chest X-ray required']
      },
      {
        id: 'malaria_rule_2',
        condition: (symptoms) => this.hasStrongSymptoms(symptoms, 'malaria') && 
                                this.symptomCount(symptoms, 'malaria') >= 3,
        conclusion: { disease: 'malaria', confidence: 0.7, requiresXray: false },
        treatment: ['Artemether-lumefantrine', 'Artesunate']
      },
      {
        id: 'typhoid_rule_1',
        condition: (symptoms) => this.hasVeryStrongSymptoms(symptoms, 'typhoid'),
        conclusion: { disease: 'typhoid', confidence: 0.8, requiresXray: true },
        treatment: ['Ciprofloxacin', 'Azithromycin', 'Chest X-ray required']
      },
      {
        id: 'typhoid_rule_2',
        condition: (symptoms) => this.hasStrongSymptoms(symptoms, 'typhoid') &&
                                this.symptomCount(symptoms, 'typhoid') >= 3,
        conclusion: { disease: 'typhoid', confidence: 0.7, requiresXray: false },
        treatment: ['Ciprofloxacin', 'Azithromycin']
      },
      {
        id: 'combined_rule',
        condition: (symptoms) => this.hasBothDiseaseSymptoms(symptoms),
        conclusion: { disease: 'malaria_typhoid_co_infection', confidence: 0.75, requiresXray: true },
        treatment: ['Combination therapy required', 'Immediate medical consultation', 'Chest X-ray required']
      }
    ];
  }
  
  async analyze(inputSymptoms) {
    try {
      const results = {
        probableConditions: [],
        confidence: 0,
        recommendations: [],
        requiresXray: false,
        suggestedTreatments: [],
        timestamp: new Date()
      };
      
      // Apply all rules and collect results
      for (const rule of this.rules) {
        if (rule.condition(inputSymptoms)) {
          const conclusion = rule.conclusion;
          
          results.probableConditions.push({
            name: this.getDiseaseName(conclusion.disease),
            confidence: conclusion.confidence,
            probability: Math.round(conclusion.confidence * 100)
          });
          
          if (conclusion.confidence > results.confidence) {
            results.confidence = conclusion.confidence;
          }
          
          if (conclusion.requiresXray) {
            results.requiresXray = true;
          }
          
          results.suggestedTreatments.push(...rule.treatment);
        }
      }
      
      // Generate recommendations based on results
      results.recommendations = this.generateRecommendations(results);
      
      // Sort conditions by confidence
      results.probableConditions.sort((a, b) => b.confidence - a.confidence);
      
      return results;
      
    } catch (error) {
      console.error('Expert system analysis failed:', error);
      throw new Error('Diagnosis analysis failed');
    }
  }
  
  hasVeryStrongSymptoms(symptoms, disease) {
    const veryStrongSymptoms = this.symptoms[disease].veryStrong.map(s => s.id);
    return symptoms.some(symptom => veryStrongSymptoms.includes(symptom));
  }
  
  hasStrongSymptoms(symptoms, disease) {
    const strongSymptoms = this.symptoms[disease].strong.map(s => s.id);
    return symptoms.some(symptom => strongSymptoms.includes(symptom));
  }
  
  symptomCount(symptoms, disease) {
    const allDiseaseSymptoms = [
      ...this.symptoms[disease].veryStrong,
      ...this.symptoms[disease].strong,
      ...this.symptoms[disease].weak,
      ...this.symptoms[disease].veryWeak
    ].map(s => s.id);
    
    return symptoms.filter(symptom => allDiseaseSymptoms.includes(symptom)).length;
  }
  
  hasBothDiseaseSymptoms(symptoms) {
    const malariaCount = this.symptomCount(symptoms, 'malaria');
    const typhoidCount = this.symptomCount(symptoms, 'typhoid');
    return malariaCount >= 2 && typhoidCount >= 2;
  }
  
  getDiseaseName(diseaseId) {
    const names = {
      malaria: 'Malaria',
      typhoid: 'Typhoid Fever',
      malaria_typhoid_co_infection: 'Malaria & Typhoid Co-infection'
    };
    return names[diseaseId] || diseaseId;
  }
  
  generateRecommendations(results) {
    const recommendations = [];
    
    if (results.confidence >= 0.7) {
      recommendations.push('High probability of infection detected - immediate medical consultation recommended');
    }
    
    if (results.requiresXray) {
      recommendations.push('Chest X-ray examination is required based on your symptoms');
    }
    
    if (results.probableConditions.length > 1) {
      recommendations.push('Multiple conditions possible - comprehensive medical evaluation needed');
    }
    
    if (results.confidence < 0.5) {
      recommendations.push('Symptoms are not strongly indicative - monitor and consult doctor if symptoms persist');
    }
    
    recommendations.push('This is a preliminary analysis - always consult with a qualified healthcare provider');
    
    return recommendations;
  }

  // Get all available symptoms for the frontend
  getAllSymptoms() {
    const allSymptoms = [];
    
    // Collect all symptoms from both diseases
    Object.keys(this.symptoms).forEach(disease => {
      Object.keys(this.symptoms[disease]).forEach(category => {
        this.symptoms[disease][category].forEach(symptom => {
          if (!allSymptoms.find(s => s.id === symptom.id)) {
            allSymptoms.push({
              ...symptom,
              category: this.getSymptomCategory(symptom.id),
              severity: this.getSymptomSeverity(symptom.id)
            });
          }
        });
      });
    });
    
    return allSymptoms;
  }

  getSymptomCategory(symptomId) {
    // Categorize symptoms for better organization
    const categories = {
      general: ['headache', 'fatigue', 'weakness', 'tiredness'],
      fever: ['persistent_high_fever', 'sweating'],
      digestive: ['abdominal_pain', 'stomach_issues', 'vomiting', 'diarrhea', 'constipation', 'loss_of_appetite'],
      respiratory: ['cough', 'chest_pain'],
      neurological: ['headache', 'back_pain', 'muscle_pain'],
      dermatological: ['rash', 'sore_throat']
    };
    
    for (const [category, symptoms] of Object.entries(categories)) {
      if (symptoms.includes(symptomId)) {
        return category;
      }
    }
    
    return 'general';
  }

  getSymptomSeverity(symptomId) {
    // Determine severity based on weight
    for (const disease of Object.values(this.symptoms)) {
      for (const [category, symptoms] of Object.entries(disease)) {
        if (symptoms.find(s => s.id === symptomId)) {
          switch (category) {
            case 'veryStrong': return 'severe';
            case 'strong': return 'moderate';
            case 'weak': return 'mild';
            case 'veryWeak': return 'mild';
            default: return 'mild';
          }
        }
      }
    }
    return 'mild';
  }
}

module.exports = ExpertSystem;
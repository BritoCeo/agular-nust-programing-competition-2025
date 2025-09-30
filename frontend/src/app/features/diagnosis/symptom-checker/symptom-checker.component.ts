import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-symptom-checker',
  templateUrl: './symptom-checker.component.html',
  styleUrls: ['./symptom-checker.component.scss']
})
export class SymptomCheckerComponent implements OnInit {
  currentStep = 1;
  selectedSymptoms: any[] = [];
  diagnosisResult: any = null;

  symptoms = [
    { id: 1, name: 'Fever', description: 'High body temperature', icon: 'thermostat' },
    { id: 2, name: 'Headache', description: 'Pain in the head', icon: 'psychology' },
    { id: 3, name: 'Nausea', description: 'Feeling of sickness', icon: 'sick' },
    { id: 4, name: 'Fatigue', description: 'Extreme tiredness', icon: 'bedtime' }
  ];

  constructor() { }

  ngOnInit(): void {
  }

  toggleSymptom(symptom: any) {
    const index = this.selectedSymptoms.findIndex(s => s.id === symptom.id);
    if (index > -1) {
      this.selectedSymptoms.splice(index, 1);
    } else {
      this.selectedSymptoms.push(symptom);
    }
  }

  nextStep() {
    if (this.currentStep < 4) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  analyzeSymptoms() {
    // Mock analysis
    this.diagnosisResult = {
      disease: 'Malaria',
      confidence: 0.85,
      recommendations: ['Take prescribed medication', 'Rest and hydrate']
    };
    this.currentStep = 4;
  }
}
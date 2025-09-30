import { Routes } from '@angular/router';

export const diagnosisRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./symptom-checker/symptom-checker.component').then(m => m.SymptomCheckerComponent)
  }
];

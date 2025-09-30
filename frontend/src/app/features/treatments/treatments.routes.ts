import { Routes } from '@angular/router';

export const treatmentsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./treatment-management/treatment-management.component').then(m => m.TreatmentManagementComponent)
  }
];

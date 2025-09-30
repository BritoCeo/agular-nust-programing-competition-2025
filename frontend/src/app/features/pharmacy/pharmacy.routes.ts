import { Routes } from '@angular/router';

export const pharmacyRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pharmacy.component').then(m => m.PharmacyComponent)
  }
];

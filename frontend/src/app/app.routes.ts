import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: '',
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.dashboardRoutes)
      },
      {
        path: 'appointments',
        loadChildren: () => import('./features/appointments/appointments.routes').then(m => m.appointmentsRoutes),
        canActivate: [roleGuard],
        data: { roles: ['doctor', 'admin'] }
      },
      {
        path: 'patients',
        loadChildren: () => import('./features/patients/patients.routes').then(m => m.patientsRoutes),
        canActivate: [roleGuard],
        data: { roles: ['doctor', 'admin'] }
      },
      {
        path: 'diagnosis',
        loadChildren: () => import('./features/diagnosis/diagnosis.routes').then(m => m.diagnosisRoutes),
        canActivate: [roleGuard],
        data: { roles: ['doctor', 'admin'] }
      },
      {
        path: 'pharmacy',
        loadChildren: () => import('./features/pharmacy/pharmacy.routes').then(m => m.pharmacyRoutes),
        canActivate: [roleGuard],
        data: { roles: ['pharmacist', 'admin'] }
      },
      {
        path: 'reports',
        loadChildren: () => import('./features/reports/reports.routes').then(m => m.reportsRoutes),
        canActivate: [roleGuard],
        data: { roles: ['admin'] }
      },
      {
        path: 'treatments',
        loadChildren: () => import('./features/treatments/treatments.routes').then(m => m.treatmentsRoutes),
        canActivate: [roleGuard],
        data: { roles: ['doctor', 'admin'] }
      },
      {
        path: 'analytics',
        loadComponent: () => import('./features/analytics/analytics.component').then(m => m.AnalyticsComponent),
        canActivate: [roleGuard],
        data: { roles: ['admin', 'doctor'] }
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/auth/login'
  }
];

import { Routes } from '@angular/router';

export const appointmentsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./appointment-list/appointment-list.component').then(m => m.AppointmentListComponent)
  },
  {
    path: 'book',
    loadComponent: () => import('./appointment-booking/appointment-booking.component').then(m => m.AppointmentBookingComponent)
  }
];

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent, 
    canActivate: [AuthGuard] 
  },
  { 
    path: 'diagnosis', 
    component: SymptomCheckerComponent, 
    canActivate: [AuthGuard] 
  },
  { 
    path: 'pharmacy', 
    component: PharmacyComponent, 
    canActivate: [AuthGuard] 
  },
  { 
    path: 'reports', 
    component: ReportsComponent, 
    canActivate: [AuthGuard] 
  },
  { 
    path: 'treatments', 
    component: TreatmentManagementComponent, 
    canActivate: [AuthGuard] 
  },
  { 
    path: 'medical-records', 
    component: MedicalRecordsComponent, 
    canActivate: [AuthGuard] 
  },
  { 
    path: 'appointments', 
    component: AppointmentListComponent, 
    canActivate: [AuthGuard] 
  },
  { 
    path: 'appointment-booking', 
    component: AppointmentBookingComponent, 
    canActivate: [AuthGuard] 
  },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

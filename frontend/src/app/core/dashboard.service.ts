import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface DashboardStats {
  overview: {
    totalPatients: number;
    totalDoctors: number;
    totalAppointments: number;
    totalDiagnoses: number;
    totalTreatments: number;
  };
  recentActivity: {
    recentDiagnoses: Array<{
      id: number;
      patient: string;
      doctor: string;
      diagnosis: string;
      confidence: number;
      status: string;
      date: string;
    }>;
    upcomingAppointments: Array<{
      id: number;
      patient: string;
      doctor: string;
      date: string;
      time: string;
      status: string;
      type: string;
    }>;
  };
}

export interface QuickActions {
  availableDoctors: Array<{
    id: number;
    name: string;
    email: string;
    specialization: string;
    phone: string;
  }>;
  recentPatients: Array<{
    id: number;
    name: string;
    email: string;
    phone: string;
  }>;
  pendingDiagnoses: Array<{
    id: number;
    diagnosis: string;
    confidence_score: number;
    created_at: string;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard/stats`)
      .pipe(
        catchError(error => {
          console.error('Dashboard stats error:', error);
          // Return mock data
          return of({
            overview: {
              totalPatients: 150,
              totalDoctors: 25,
              totalAppointments: 45,
              totalDiagnoses: 120,
              totalTreatments: 80
            },
            recentActivity: {
              recentDiagnoses: [
                {
                  id: 1,
                  patient: 'John Doe',
                  doctor: 'Dr. Sarah Johnson',
                  diagnosis: 'Malaria',
                  confidence: 0.85,
                  status: 'confirmed',
                  date: new Date().toISOString()
                },
                {
                  id: 2,
                  patient: 'Jane Smith',
                  doctor: 'Dr. Michael Brown',
                  diagnosis: 'Typhoid Fever',
                  confidence: 0.92,
                  status: 'confirmed',
                  date: new Date().toISOString()
                }
              ],
              upcomingAppointments: [
                {
                  id: 1,
                  patient: 'Alice Johnson',
                  doctor: 'Dr. Sarah Johnson',
                  date: new Date().toISOString(),
                  time: '10:00 AM',
                  status: 'scheduled',
                  type: 'consultation'
                }
              ]
            }
          });
        })
      );
  }

  getQuickActions(): Observable<QuickActions> {
    return this.http.get<QuickActions>(`${this.apiUrl}/dashboard/quick-actions`)
      .pipe(
        catchError(error => {
          console.error('Quick actions error:', error);
          // Return mock data
          return of({
            availableDoctors: [
              {
                id: 1,
                name: 'Dr. Sarah Johnson',
                email: 'sarah.johnson@mesmtf.com',
                specialization: 'Internal Medicine',
                phone: '+1-555-0123'
              },
              {
                id: 2,
                name: 'Dr. Michael Brown',
                email: 'michael.brown@mesmtf.com',
                specialization: 'Infectious Diseases',
                phone: '+1-555-0124'
              }
            ],
            recentPatients: [
              {
                id: 1,
                name: 'John Doe',
                email: 'john.doe@email.com',
                phone: '+1-555-0125'
              },
              {
                id: 2,
                name: 'Jane Smith',
                email: 'jane.smith@email.com',
                phone: '+1-555-0126'
              }
            ],
            pendingDiagnoses: [
              {
                id: 1,
                diagnosis: 'Malaria',
                confidence_score: 0.75,
                created_at: new Date().toISOString()
              }
            ]
          });
        })
      );
  }
}

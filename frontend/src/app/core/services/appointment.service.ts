import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Appointment, AppointmentRequest, AppointmentFilters } from '../models/appointment.model';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  constructor(private http: HttpClient) {}

  getAppointments(filters?: AppointmentFilters): Observable<Appointment[]> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key as keyof AppointmentFilters];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<Appointment[]>(`${environment.apiUrl}/appointments`, { params });
  }

  getAppointmentById(id: string): Observable<Appointment> {
    return this.http.get<Appointment>(`${environment.apiUrl}/appointments/${id}`);
  }

  createAppointment(appointment: AppointmentRequest): Observable<Appointment> {
    return this.http.post<Appointment>(`${environment.apiUrl}/appointments`, appointment);
  }

  updateAppointment(id: string, appointment: Partial<Appointment>): Observable<Appointment> {
    return this.http.put<Appointment>(`${environment.apiUrl}/appointments/${id}`, appointment);
  }

  cancelAppointment(id: string): Observable<void> {
    return this.http.patch<void>(`${environment.apiUrl}/appointments/${id}/cancel`, {});
  }

  completeAppointment(id: string, notes: string): Observable<Appointment> {
    return this.http.patch<Appointment>(`${environment.apiUrl}/appointments/${id}/complete`, { notes });
  }

  getAppointmentsByDate(date: Date): Observable<Appointment[]> {
    const dateStr = date.toISOString().split('T')[0];
    return this.http.get<Appointment[]>(`${environment.apiUrl}/appointments/date/${dateStr}`);
  }

  getUpcomingAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${environment.apiUrl}/appointments/upcoming`);
  }
}

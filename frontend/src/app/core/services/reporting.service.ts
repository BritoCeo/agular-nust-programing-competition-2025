import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface ReportData {
  id: string;
  name: string;
  type: ReportType;
  data: any;
  generatedAt: Date;
  parameters: ReportParameters;
}

export interface ReportParameters {
  dateFrom: Date;
  dateTo: Date;
  filters?: any;
  groupBy?: string;
  format?: 'json' | 'csv' | 'pdf' | 'excel';
}

export enum ReportType {
  PATIENT_STATISTICS = 'patient_statistics',
  APPOINTMENT_ANALYTICS = 'appointment_analytics',
  DIAGNOSIS_REPORTS = 'diagnosis_reports',
  TREATMENT_EFFECTIVENESS = 'treatment_effectiveness',
  FINANCIAL_REPORTS = 'financial_reports',
  SYSTEM_USAGE = 'system_usage',
  EXPERT_SYSTEM_PERFORMANCE = 'expert_system_performance'
}

export interface DashboardMetrics {
  totalPatients: number;
  totalAppointments: number;
  totalDiagnoses: number;
  totalTreatments: number;
  averageDiagnosisTime: number;
  systemUptime: number;
  expertSystemAccuracy: number;
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReportingService {
  private baseUrl = `${environment.apiUrl}/reports`;
  private reportCache = new Map<string, ReportData>();

  constructor(private http: HttpClient) {}

  // Generate a new report
  generateReport(type: ReportType, parameters: ReportParameters): Observable<ReportData> {
    const params = new HttpParams()
      .set('type', type)
      .set('dateFrom', parameters.dateFrom.toISOString())
      .set('dateTo', parameters.dateTo.toISOString())
      .set('format', parameters.format || 'json');

    if (parameters.filters) {
      Object.keys(parameters.filters).forEach(key => {
        params.set(key, parameters.filters[key]);
      });
    }

    if (parameters.groupBy) {
      params.set('groupBy', parameters.groupBy);
    }

    return this.http.post<ReportData>(`${this.baseUrl}/generate`, null, { params })
      .pipe(
        map(report => {
          this.reportCache.set(report.id, report);
          return report;
        })
      );
  }

  // Get dashboard metrics
  getDashboardMetrics(): Observable<DashboardMetrics> {
    return this.http.get<DashboardMetrics>(`${this.baseUrl}/dashboard-metrics`);
  }

  // Get patient statistics
  getPatientStatistics(dateFrom: Date, dateTo: Date): Observable<ChartData> {
    const params = new HttpParams()
      .set('dateFrom', dateFrom.toISOString())
      .set('dateTo', dateTo.toISOString());

    return this.http.get<ChartData>(`${this.baseUrl}/patient-statistics`, { params });
  }

  // Get appointment analytics
  getAppointmentAnalytics(dateFrom: Date, dateTo: Date): Observable<ChartData> {
    const params = new HttpParams()
      .set('dateFrom', dateFrom.toISOString())
      .set('dateTo', dateTo.toISOString());

    return this.http.get<ChartData>(`${this.baseUrl}/appointment-analytics`, { params });
  }

  // Get diagnosis reports
  getDiagnosisReports(dateFrom: Date, dateTo: Date): Observable<ChartData> {
    const params = new HttpParams()
      .set('dateFrom', dateFrom.toISOString())
      .set('dateTo', dateTo.toISOString());

    return this.http.get<ChartData>(`${this.baseUrl}/diagnosis-reports`, { params });
  }

  // Get treatment effectiveness
  getTreatmentEffectiveness(dateFrom: Date, dateTo: Date): Observable<ChartData> {
    const params = new HttpParams()
      .set('dateFrom', dateFrom.toISOString())
      .set('dateTo', dateTo.toISOString());

    return this.http.get<ChartData>(`${this.baseUrl}/treatment-effectiveness`, { params });
  }

  // Get financial reports
  getFinancialReports(dateFrom: Date, dateTo: Date): Observable<ChartData> {
    const params = new HttpParams()
      .set('dateFrom', dateFrom.toISOString())
      .set('dateTo', dateTo.toISOString());

    return this.http.get<ChartData>(`${this.baseUrl}/financial-reports`, { params });
  }

  // Get system usage statistics
  getSystemUsageStats(dateFrom: Date, dateTo: Date): Observable<ChartData> {
    const params = new HttpParams()
      .set('dateFrom', dateFrom.toISOString())
      .set('dateTo', dateTo.toISOString());

    return this.http.get<ChartData>(`${this.baseUrl}/system-usage`, { params });
  }

  // Get expert system performance
  getExpertSystemPerformance(dateFrom: Date, dateTo: Date): Observable<ChartData> {
    const params = new HttpParams()
      .set('dateFrom', dateFrom.toISOString())
      .set('dateTo', dateTo.toISOString());

    return this.http.get<ChartData>(`${this.baseUrl}/expert-system-performance`, { params });
  }

  // Export report to different formats
  exportReport(reportId: string, format: 'pdf' | 'csv' | 'excel'): Observable<Blob> {
    const params = new HttpParams().set('format', format);
    return this.http.get(`${this.baseUrl}/${reportId}/export`, { 
      params, 
      responseType: 'blob' 
    });
  }

  // Get cached report
  getCachedReport(reportId: string): ReportData | undefined {
    return this.reportCache.get(reportId);
  }

  // Clear report cache
  clearReportCache(): void {
    this.reportCache.clear();
  }

  // Get available report types
  getAvailableReportTypes(): Observable<{ type: ReportType; name: string; description: string }[]> {
    return this.http.get<{ type: ReportType; name: string; description: string }[]>(`${this.baseUrl}/types`);
  }

  // Schedule recurring report
  scheduleReport(type: ReportType, parameters: ReportParameters, schedule: string): Observable<{ id: string; schedule: string }> {
    return this.http.post<{ id: string; schedule: string }>(`${this.baseUrl}/schedule`, {
      type,
      parameters,
      schedule
    });
  }

  // Get scheduled reports
  getScheduledReports(): Observable<{ id: string; type: ReportType; schedule: string; lastRun: Date; nextRun: Date }[]> {
    return this.http.get<{ id: string; type: ReportType; schedule: string; lastRun: Date; nextRun: Date }[]>(`${this.baseUrl}/scheduled`);
  }

  // Cancel scheduled report
  cancelScheduledReport(scheduleId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/schedule/${scheduleId}`);
  }
}

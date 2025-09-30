import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ChartComponent } from '../../shared/components/chart/chart.component';
import { ReportingService, ReportType, DashboardMetrics } from '../../core/services/reporting.service';
import { AppChartData } from '../../shared/components/chart/chart.component';
import { Subject, takeUntil, forkJoin } from 'rxjs';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    ReactiveFormsModule,
    ChartComponent
  ],
  template: `
    <div class="analytics-container">
      <div class="analytics-header">
        <h1>Analytics Dashboard</h1>
        <div class="date-range-selector">
          <mat-form-field appearance="outline">
            <mat-label>From Date</mat-label>
            <input matInput [matDatepicker]="fromPicker" formControlName="dateFrom">
            <mat-datepicker-toggle matSuffix [for]="fromPicker"></mat-datepicker-toggle>
            <mat-datepicker #fromPicker></mat-datepicker>
          </mat-form-field>
          
          <mat-form-field appearance="outline">
            <mat-label>To Date</mat-label>
            <input matInput [matDatepicker]="toPicker" formControlName="dateTo">
            <mat-datepicker-toggle matSuffix [for]="toPicker"></mat-datepicker-toggle>
            <mat-datepicker #toPicker></mat-datepicker>
          </mat-form-field>
          
          <button mat-raised-button color="primary" (click)="refreshData()" [disabled]="isLoading">
            <mat-icon>refresh</mat-icon>
            Refresh
          </button>
        </div>
      </div>

      <!-- Metrics Cards -->
      <div class="metrics-grid" *ngIf="metrics">
        <mat-card class="metric-card">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon patients">
                <mat-icon>people</mat-icon>
              </div>
              <div class="metric-info">
                <h3>{{ metrics.totalPatients }}</h3>
                <p>Total Patients</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon appointments">
                <mat-icon>event</mat-icon>
              </div>
              <div class="metric-info">
                <h3>{{ metrics.totalAppointments }}</h3>
                <p>Total Appointments</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon diagnoses">
                <mat-icon>psychology</mat-icon>
              </div>
              <div class="metric-info">
                <h3>{{ metrics.totalDiagnoses }}</h3>
                <p>Total Diagnoses</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon treatments">
                <mat-icon>medication</mat-icon>
              </div>
              <div class="metric-info">
                <h3>{{ metrics.totalTreatments }}</h3>
                <p>Total Treatments</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon time">
                <mat-icon>schedule</mat-icon>
              </div>
              <div class="metric-info">
                <h3>{{ metrics.averageDiagnosisTime }}m</h3>
                <p>Avg Diagnosis Time</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon accuracy">
                <mat-icon>trending_up</mat-icon>
              </div>
              <div class="metric-info">
                <h3>{{ metrics.expertSystemAccuracy }}%</h3>
                <p>System Accuracy</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Charts Section -->
      <mat-tab-group class="charts-tabs">
        <mat-tab label="Patient Analytics">
          <div class="chart-section">
            <app-chart 
              title="Patient Registration Trends"
              type="line"
              [data]="patientData"
              [showLegend]="true"
              [allowDownload]="true">
            </app-chart>
          </div>
        </mat-tab>

        <mat-tab label="Appointment Analytics">
          <div class="chart-section">
            <app-chart 
              title="Appointment Distribution"
              type="bar"
              [data]="appointmentData"
              [showLegend]="true"
              [allowDownload]="true">
            </app-chart>
          </div>
        </mat-tab>

        <mat-tab label="Diagnosis Reports">
          <div class="chart-section">
            <app-chart 
              title="Diagnosis Categories"
              type="doughnut"
              [data]="diagnosisData"
              [showLegend]="true"
              [allowDownload]="true">
            </app-chart>
          </div>
        </mat-tab>

        <mat-tab label="Treatment Effectiveness">
          <div class="chart-section">
            <app-chart 
              title="Treatment Success Rates"
              type="radar"
              [data]="treatmentData"
              [showLegend]="true"
              [allowDownload]="true">
            </app-chart>
          </div>
        </mat-tab>

        <mat-tab label="System Performance">
          <div class="chart-section">
            <app-chart 
              title="System Usage Statistics"
              type="line"
              [data]="systemData"
              [showLegend]="true"
              [allowDownload]="true">
            </app-chart>
          </div>
        </mat-tab>
      </mat-tab-group>

      <!-- Loading Spinner -->
      <div class="loading-overlay" *ngIf="isLoading">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Loading analytics data...</p>
      </div>
    </div>
  `,
  styles: [`
    .analytics-container {
      padding: 2rem;
      background: #f5f5f5;
      min-height: 100vh;
    }

    .analytics-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .date-range-selector {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .metric-card {
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s ease;
    }

    .metric-card:hover {
      transform: translateY(-2px);
    }

    .metric-content {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .metric-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .metric-icon.patients {
      background: linear-gradient(135deg, #667eea, #764ba2);
    }

    .metric-icon.appointments {
      background: linear-gradient(135deg, #f093fb, #f5576c);
    }

    .metric-icon.diagnoses {
      background: linear-gradient(135deg, #4facfe, #00f2fe);
    }

    .metric-icon.treatments {
      background: linear-gradient(135deg, #43e97b, #38f9d7);
    }

    .metric-icon.time {
      background: linear-gradient(135deg, #ffecd2, #fcb69f);
    }

    .metric-icon.accuracy {
      background: linear-gradient(135deg, #a8edea, #fed6e3);
    }

    .metric-icon mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .metric-info h3 {
      font-size: 2rem;
      font-weight: 700;
      margin: 0;
      color: #333;
    }

    .metric-info p {
      margin: 0;
      color: #666;
      font-size: 0.875rem;
    }

    .charts-tabs {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .chart-section {
      padding: 2rem;
    }

    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(255, 255, 255, 0.9);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .loading-overlay p {
      margin-top: 1rem;
      color: #666;
    }

    @media (max-width: 768px) {
      .analytics-container {
        padding: 1rem;
      }
      
      .analytics-header {
        flex-direction: column;
        gap: 1rem;
      }
      
      .date-range-selector {
        flex-direction: column;
        width: 100%;
      }
      
      .metrics-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AnalyticsComponent implements OnInit, OnDestroy {
  dateRangeForm: FormGroup;
  isLoading = false;
  metrics?: DashboardMetrics;
  patientData?: AppChartData;
  appointmentData?: AppChartData;
  diagnosisData?: AppChartData;
  treatmentData?: AppChartData;
  systemData?: AppChartData;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private reportingService: ReportingService
  ) {
    this.dateRangeForm = this.fb.group({
      dateFrom: [new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)], // 30 days ago
      dateTo: [new Date()]
    });
  }

  ngOnInit(): void {
    this.loadAnalyticsData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refreshData(): void {
    this.loadAnalyticsData();
  }

  private loadAnalyticsData(): void {
    this.isLoading = true;
    const formValue = this.dateRangeForm.value;
    const dateFrom = formValue.dateFrom;
    const dateTo = formValue.dateTo;

    // Load all analytics data in parallel
    forkJoin({
      metrics: this.reportingService.getDashboardMetrics(),
      patientData: this.reportingService.getPatientStatistics(dateFrom, dateTo),
      appointmentData: this.reportingService.getAppointmentAnalytics(dateFrom, dateTo),
      diagnosisData: this.reportingService.getDiagnosisReports(dateFrom, dateTo),
      treatmentData: this.reportingService.getTreatmentEffectiveness(dateFrom, dateTo),
      systemData: this.reportingService.getSystemUsageStats(dateFrom, dateTo)
    })
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (data) => {
        this.metrics = data.metrics;
        this.patientData = data.patientData;
        this.appointmentData = data.appointmentData;
        this.diagnosisData = data.diagnosisData;
        this.treatmentData = data.treatmentData;
        this.systemData = data.systemData;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading analytics data:', error);
        this.isLoading = false;
      }
    });
  }
}

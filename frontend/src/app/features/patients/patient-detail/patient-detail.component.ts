import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, RouterModule],
  template: `
    <div class="patient-detail-container">
      <div class="header">
        <button mat-icon-button routerLink="/patients">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Patient Details</h1>
      </div>
      
      <mat-card>
        <mat-card-content>
          <p>Patient details will be implemented here.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .patient-detail-container {
      padding: 2rem;
    }
    
    .header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 2rem;
    }
  `]
})
export class PatientDetailComponent {}

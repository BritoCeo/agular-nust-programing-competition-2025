import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, RouterModule],
  template: `
    <div class="patient-list-container">
      <div class="header">
        <h1>Patients</h1>
        <button mat-raised-button color="primary" routerLink="/patients/add">
          <mat-icon>add</mat-icon>
          Add Patient
        </button>
      </div>
      
      <mat-card>
        <mat-card-content>
          <p>Patient list will be implemented here.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .patient-list-container {
      padding: 2rem;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
  `]
})
export class PatientListComponent {}

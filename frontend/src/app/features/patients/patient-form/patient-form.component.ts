import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, RouterModule],
  template: `
    <div class="patient-form-container">
      <div class="header">
        <button mat-icon-button routerLink="/patients">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Add Patient</h1>
      </div>
      
      <mat-card>
        <mat-card-content>
          <p>Patient form will be implemented here.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .patient-form-container {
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
export class PatientFormComponent {}

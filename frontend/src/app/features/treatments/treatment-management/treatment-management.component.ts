import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-treatment-management',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <div class="treatment-management-container">
      <h1>Treatment Management</h1>
      
      <mat-card>
        <mat-card-content>
          <p>Treatment management will be implemented here.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .treatment-management-container {
      padding: 2rem;
    }
  `]
})
export class TreatmentManagementComponent {}

import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-treatment-management',
  templateUrl: './treatment-management.component.html',
  styleUrls: ['./treatment-management.component.scss']
})
export class TreatmentManagementComponent implements OnInit {
  treatments = [
    { id: 1, patient: 'John Doe', condition: 'Malaria', status: 'Active' },
    { id: 2, patient: 'Jane Smith', condition: 'Typhoid', status: 'Completed' }
  ];

  constructor() { }

  ngOnInit(): void {
  }
}

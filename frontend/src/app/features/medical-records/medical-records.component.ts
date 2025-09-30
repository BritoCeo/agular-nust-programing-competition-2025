import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-medical-records',
  templateUrl: './medical-records.component.html',
  styleUrls: ['./medical-records.component.scss']
})
export class MedicalRecordsComponent implements OnInit {
  records = [
    { id: 1, patient: 'John Doe', diagnosis: 'Malaria', date: '2024-01-15' },
    { id: 2, patient: 'Jane Smith', diagnosis: 'Typhoid', date: '2024-01-14' }
  ];

  constructor() { }

  ngOnInit(): void {
  }
}

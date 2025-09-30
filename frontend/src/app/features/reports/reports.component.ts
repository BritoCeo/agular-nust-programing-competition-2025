import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements OnInit {
  reports = [
    { id: 1, title: 'Monthly Diagnosis Report', date: '2024-01-15', type: 'Diagnosis' },
    { id: 2, title: 'Patient Statistics', date: '2024-01-14', type: 'Statistics' }
  ];

  constructor() { }

  ngOnInit(): void {
  }
}
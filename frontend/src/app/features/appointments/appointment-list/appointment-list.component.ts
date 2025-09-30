import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-appointment-list',
  templateUrl: './appointment-list.component.html',
  styleUrls: ['./appointment-list.component.scss']
})
export class AppointmentListComponent implements OnInit {
  appointments = [
    { id: 1, patient: 'John Doe', doctor: 'Dr. Sarah Johnson', date: '2024-01-20', time: '10:00 AM' },
    { id: 2, patient: 'Jane Smith', doctor: 'Dr. Michael Brown', date: '2024-01-21', time: '2:00 PM' }
  ];

  constructor() { }

  ngOnInit(): void {
  }
}
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-appointment-booking',
  templateUrl: './appointment-booking.component.html',
  styleUrls: ['./appointment-booking.component.scss']
})
export class AppointmentBookingComponent implements OnInit {
  doctors = [
    { id: 1, name: 'Dr. Sarah Johnson', specialization: 'Internal Medicine' },
    { id: 2, name: 'Dr. Michael Brown', specialization: 'Infectious Diseases' }
  ];

  constructor() { }

  ngOnInit(): void {
  }
}
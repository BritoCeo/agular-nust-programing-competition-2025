import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, User } from '../../../core/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  currentUser: User | null = null;
  isLoading = false;
  notificationCount = 3;

  notifications = [
    {
      icon: 'psychology',
      title: 'New Diagnosis',
      message: 'AI diagnosis completed for John Doe',
      time: '2 minutes ago'
    },
    {
      icon: 'event',
      title: 'Appointment Reminder',
      message: 'Upcoming appointment in 30 minutes',
      time: '15 minutes ago'
    },
    {
      icon: 'local_hospital',
      title: 'Treatment Update',
      message: 'Treatment plan updated for Jane Smith',
      time: '1 hour ago'
    }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe((user: User | null) => {
      this.currentUser = user;
    });
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }

  goToSettings() {
    this.router.navigate(['/settings']);
  }

  goToHelp() {
    this.router.navigate(['/help']);
  }

  logout() {
    this.authService.logout();
  }

  markAllAsRead() {
    this.notificationCount = 0;
  }
}

import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService, User } from '../../core/auth.service';
import { DashboardService, DashboardStats, QuickActions } from '../../core/dashboard.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  stats: DashboardStats | null = null;
  quickActions: QuickActions | null = null;
  isLoading = false;

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private router: Router,
    private dashboardService: DashboardService
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe((user: User | null) => {
      this.currentUser = user;
    });
    
    this.loadDashboardStats();
  }

  loadDashboardStats() {
    this.isLoading = true;
    
    this.dashboardService.getDashboardStats().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load dashboard stats:', error);
        this.isLoading = false;
      }
    });
  }

  navigateTo(route: string) {
    this.router.navigate([route]);
  }

  getTimeOfDay(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    return 'Evening';
  }

  getDashboardSubtitle(): string {
    const role = this.currentUser?.role;
    const timeOfDay = this.getTimeOfDay().toLowerCase();
    
    switch (role) {
      case 'admin':
        return `Welcome to the admin panel. Here's your system overview for this ${timeOfDay}.`;
      case 'doctor':
        return `Ready to provide excellent care? Here's your medical dashboard for this ${timeOfDay}.`;
      case 'nurse':
        return `Time to deliver compassionate care. Here's your nursing dashboard for this ${timeOfDay}.`;
      case 'pharmacist':
        return `Ready to manage medications? Here's your pharmacy dashboard for this ${timeOfDay}.`;
      case 'patient':
        return `Take control of your health. Here's your personal medical dashboard for this ${timeOfDay}.`;
      default:
        return `Here's your medical system overview for this ${timeOfDay}.`;
    }
  }

  getRoleIcon(role?: string): string {
    if (!role) return 'person';
    switch (role) {
      case 'admin': return 'admin_panel_settings';
      case 'doctor': return 'medical_services';
      case 'nurse': return 'health_and_safety';
      case 'pharmacist': return 'local_pharmacy';
      case 'patient': return 'person';
      default: return 'person';
    }
  }

  refreshData(): void {
    this.loadDashboardStats();
  }
}
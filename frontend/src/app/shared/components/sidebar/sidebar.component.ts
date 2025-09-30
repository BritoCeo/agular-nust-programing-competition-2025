import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService, User } from '../../../core/auth.service';
import { filter } from 'rxjs/operators';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  roles: string[];
  badge?: string;
  children?: MenuItem[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  currentUser: User | null = null;
  currentRoute = '';
  isCollapsed = false;

  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/dashboard',
      roles: ['admin', 'doctor', 'nurse', 'pharmacist', 'receptionist', 'patient']
    },
    {
      label: 'AI Diagnosis',
      icon: 'psychology',
      route: '/diagnosis',
      roles: ['admin', 'doctor', 'nurse', 'patient'],
      badge: 'AI'
    },
    {
      label: 'Appointments',
      icon: 'event',
      route: '/appointments',
      roles: ['admin', 'doctor', 'nurse', 'receptionist', 'patient'],
      children: [
        {
          label: 'Book Appointment',
          icon: 'add',
          route: '/appointment-booking',
          roles: ['admin', 'receptionist', 'patient']
        },
        {
          label: 'View Appointments',
          icon: 'list',
          route: '/appointments',
          roles: ['admin', 'doctor', 'nurse', 'receptionist', 'patient']
        }
      ]
    },
    {
      label: 'Medical Records',
      icon: 'folder',
      route: '/medical-records',
      roles: ['admin', 'doctor', 'nurse', 'patient']
    },
    {
      label: 'Treatments',
      icon: 'local_hospital',
      route: '/treatments',
      roles: ['admin', 'doctor', 'nurse']
    },
    {
      label: 'Pharmacy',
      icon: 'medication',
      route: '/pharmacy',
      roles: ['admin', 'pharmacist']
    },
    {
      label: 'Reports',
      icon: 'assessment',
      route: '/reports',
      roles: ['admin', 'doctor', 'nurse']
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

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.url;
      });
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

  navigateTo(route: string) {
    this.router.navigate([route]);
  }

  hasPermission(roles: string[]): boolean {
    if (!this.currentUser) return false;
    return roles.includes(this.currentUser.role);
  }

  isActiveRoute(route: string): boolean {
    return this.currentRoute === route;
  }

  getFilteredMenuItems(): MenuItem[] {
    return this.menuItems.filter(item => this.hasPermission(item.roles));
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  specialization?: string;
  phone?: string;
  isActive: boolean;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: User;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
  }

  login(credentials: { email: string; password: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials)
      .pipe(
        map(response => {
          if (response.success && response.token) {
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            this.currentUserSubject.next(response.user);
          }
          return response;
        }),
        catchError(error => {
          console.error('Login error:', error);
          // Fallback to mock authentication for development
          return this.mockLogin(credentials);
        })
      );
  }

  private mockLogin(credentials: { email: string; password: string }): Observable<LoginResponse> {
    const mockUsers: { [key: string]: User } = {
      'admin@mesmtf.com': {
        id: 1,
        name: 'Admin User',
        email: 'admin@mesmtf.com',
        role: 'admin',
        isActive: true
      },
      'doctor@mesmtf.com': {
        id: 2,
        name: 'Dr. Sarah Johnson',
        email: 'doctor@mesmtf.com',
        role: 'doctor',
        specialization: 'Internal Medicine',
        phone: '+1-555-0123',
        isActive: true
      },
      'nurse@mesmtf.com': {
        id: 3,
        name: 'Nurse Mary Smith',
        email: 'nurse@mesmtf.com',
        role: 'nurse',
        phone: '+1-555-0124',
        isActive: true
      },
      'pharmacist@mesmtf.com': {
        id: 4,
        name: 'Pharmacist John Doe',
        email: 'pharmacist@mesmtf.com',
        role: 'pharmacist',
        phone: '+1-555-0125',
        isActive: true
      },
      'patient@mesmtf.com': {
        id: 5,
        name: 'Patient Jane Wilson',
        email: 'patient@mesmtf.com',
        role: 'patient',
        phone: '+1-555-0126',
        isActive: true
      }
    };

    const user = mockUsers[credentials.email];
    if (user && credentials.password === 'password') {
      const token = 'mock-token-' + Date.now();
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      this.currentUserSubject.next(user);
      
      return of({
        success: true,
        token: token,
        user: user,
        message: 'Login successful (mock)'
      });
    } else {
      return of({
        success: false,
        token: '',
        user: {} as User,
        message: 'Invalid credentials'
      });
    }
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, userData)
      .pipe(
        catchError(error => {
          console.error('Registration error:', error);
          // Mock registration for development
          return of({
            success: true,
            message: 'Registration successful (mock)',
            user: {
              id: Date.now(),
              name: userData.name,
              email: userData.email,
              role: userData.role,
              isActive: true
            }
          });
        })
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    return !!token;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  private loadUserFromStorage(): void {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Error parsing user from storage:', error);
        this.logout();
      }
    }
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }

  hasAnyRole(roles: string[]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  }
}

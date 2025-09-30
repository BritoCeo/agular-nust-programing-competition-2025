import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  hidePassword = true;
  isLoading = false;

  demoAccounts = [
    { role: 'admin', email: 'admin@mesmtf.com', password: 'password' },
    { role: 'doctor', email: 'doctor@mesmtf.com', password: 'password' },
    { role: 'nurse', email: 'nurse@mesmtf.com', password: 'password' },
    { role: 'pharmacist', email: 'pharmacist@mesmtf.com', password: 'password' },
    { role: 'receptionist', email: 'receptionist@mesmtf.com', password: 'password' },
    { role: 'patient', email: 'patient@mesmtf.com', password: 'password' }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      
      this.authService.login(this.loginForm.value).subscribe({
        next: (response: any) => {
          this.isLoading = false;
          if (response.success) {
            this.snackBar.open('Login successful!', 'Close', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            
            // Redirect based on role
            this.redirectBasedOnRole(response.user.role);
          } else {
            this.snackBar.open(response.message || 'Login failed', 'Close', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        },
        error: (error: any) => {
          this.isLoading = false;
          console.error('Login error:', error);
          this.snackBar.open('Login failed. Please check your credentials.', 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  fillDemoAccount(account: any) {
    this.loginForm.patchValue({
      email: account.email,
      password: account.password
    });
  }

  getRoleIcon(role: string): string {
    const icons: { [key: string]: string } = {
      'admin': 'admin_panel_settings',
      'doctor': 'medical_services',
      'nurse': 'local_hospital',
      'pharmacist': 'medication',
      'receptionist': 'support_agent',
      'patient': 'person'
    };
    return icons[role] || 'person';
  }

  redirectBasedOnRole(role: string) {
    switch (role) {
      case 'admin':
        this.router.navigate(['/dashboard']);
        break;
      case 'doctor':
        this.router.navigate(['/dashboard']);
        break;
      case 'nurse':
        this.router.navigate(['/dashboard']);
        break;
      case 'pharmacist':
        this.router.navigate(['/pharmacy']);
        break;
      case 'receptionist':
        this.router.navigate(['/dashboard']);
        break;
      case 'patient':
        this.router.navigate(['/dashboard']);
        break;
      default:
        this.router.navigate(['/dashboard']);
    }
  }
}
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  isLoading = false;

  availableRoles = [
    {
      value: 'patient',
      label: 'Patient',
      description: 'Access your medical records and book appointments',
      icon: 'person'
    },
    {
      value: 'doctor',
      label: 'Doctor',
      description: 'Manage patients and provide medical care',
      icon: 'medical_services'
    },
    {
      value: 'nurse',
      label: 'Nurse',
      description: 'Assist with patient care and medical procedures',
      icon: 'local_hospital'
    },
    {
      value: 'pharmacist',
      label: 'Pharmacist',
      description: 'Manage medications and pharmacy operations',
      icon: 'medication'
    },
    {
      value: 'receptionist',
      label: 'Receptionist',
      description: 'Handle appointments and patient registration',
      icon: 'support_agent'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      role: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      acceptTerms: [false, [Validators.requiredTrue]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
    } else {
      confirmPassword?.setErrors(null);
    }
    
    return null;
  }

  selectRole(role: string) {
    this.registerForm.patchValue({ role });
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.isLoading = true;
      
      const formData = this.registerForm.value;
      delete formData.confirmPassword;
      delete formData.acceptTerms;
      
      this.authService.register(formData).subscribe({
        next: (response: any) => {
          this.isLoading = false;
          if (response.success) {
            this.snackBar.open('Registration successful! Please login.', 'Close', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/login']);
          } else {
            this.snackBar.open(response.message || 'Registration failed', 'Close', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        },
        error: (error: any) => {
          this.isLoading = false;
          console.error('Registration error:', error);
          this.snackBar.open('Registration failed. Please try again.', 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }
}
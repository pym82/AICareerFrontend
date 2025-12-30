import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/services/auth.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-otp-verification',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  templateUrl: './otp-verification.component.html',
  styles: [`
    .otp-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background-color: #f5f5f5;
    }
    mat-card {
      width: 350px;
      padding: 20px;
    }
    .full-width {
      width: 100%;
      margin-bottom: 15px;
    }
  `]
})
export class OtpVerificationComponent implements OnInit {
  otpForm: FormGroup;
  mobile: string = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern('^[0-9]{4}$')]]
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.mobile = params['mobile'];
      if (!this.mobile) {
        this.router.navigate(['/login']);
      }
    });
  }

  onVerify() {
    if (this.otpForm.valid) {
      this.isLoading = true;
      const otp = this.otpForm.get('otp')?.value;

      this.authService.login(this.mobile, otp).subscribe({
        next: (res) => {
          this.isLoading = false;
          this.snackBar.open('Login Successful!', 'Close', { duration: 3000 });
          // Navigation handled in AuthService but safe to keep or remove if AuthService does it
        },
        error: (err) => {
          this.isLoading = false;
          this.snackBar.open('Login Failed. Invalid OTP?', 'Close', { duration: 3000 });
        }
      });
    }
  }
}

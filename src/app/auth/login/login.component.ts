import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './login.component.html',
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background-color: #f5f5f5;
    }
    mat-card {
      width: 400px;
      padding: 20px;
    }
    .full-width {
      width: 100%;
      margin-bottom: 15px;
    }
    .divider {
      text-align: center;
      margin: 20px 0;
      color: #666;
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]]
    });
  }

  onSendOtp() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const mobile = this.loginForm.get('mobile')?.value;
      this.authService.sendOtp(mobile).subscribe(() => {
        this.isLoading = false;
        // Navigate to OTP page with mobile number as state or query param
        this.router.navigate(['/otp-verification'], { queryParams: { mobile } });
      });
    }
  }

  onGoogleLogin() {
    this.isLoading = true;
    this.authService.loginWithGoogle().subscribe(() => {
      this.isLoading = false;
      this.router.navigate(['/dashboard']);
    });
  }
}

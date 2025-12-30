import { jwtDecode } from 'jwt-decode';
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id?: number;
  name: string;
  email?: string;
  mobile?: string;
  token?: string;
  role?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  currentUser = signal<User | null>(this.getUserFromStorage());

  constructor(private http: HttpClient, private router: Router) { }

  login(mobile: string, otp: string) {
    return this.http.post<{ token: string }>(`${this.apiUrl}/login`, { mobile, otp })
      .pipe(tap(res => this.handleAuthSuccess(res.token, mobile)));
  }

  sendOtp(mobile: string) {
    // Mock sending OTP - in real app call backend /auth/send-otp
    return of(true);
  }

  register(userData: any) {
    return this.http.post<{ token: string }>(`${this.apiUrl}/register`, userData)
      .pipe(tap(res => this.handleAuthSuccess(res.token, userData.email || userData.name))); // Fallback for name/email
  }

  loginWithGoogle() {
    // Mock for now, or implement real OAuth
    const mockToken = 'google_mock_token';
    this.handleAuthSuccess(mockToken, 'Google User');
    return of(true);
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!this.currentUser();
  }

  private handleAuthSuccess(token: string, identifier: string) {
    localStorage.setItem('token', token);

    let role = 'Candidate';
    try {
      const decoded: any = jwtDecode(token);
      console.log('Decoded Token:', decoded); // Debugging

      role = decoded.role || decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || 'Candidate';
      console.log('Extracted Role:', role);   // Debugging
    } catch (e) {
      console.error('Failed to decode token', e);
    }

    const user: User = { name: identifier, token, role };
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUser.set(user);

    if (role === 'Admin') {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  private getUserFromStorage(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
}

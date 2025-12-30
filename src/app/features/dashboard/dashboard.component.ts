import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/api/dashboard.service';
import { AuthService } from '../../core/services/auth.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, RouterModule, MatSnackBarModule, MatDialogModule, FormsModule, MatInputModule, MatFormFieldModule],
  templateUrl: './dashboard.component.html',
  styles: [`
    .dashboard-container { padding: 20px; }
    .stat-card { margin-bottom: 20px; text-align: center; }
    .stat-value { font-size: 2.5rem; font-weight: bold; color: #3f51b5; }
    .activity-list { display: flex; flex-direction: column; gap: 10px; }
    .activity-item { display: flex; align-items: center; padding: 10px; border-bottom: 1px solid #eee; }
    .schedule-card { background: #e3f2fd; }
  `]
})
export class DashboardComponent {
  stats = {
    interviewsCompleted: 0,
    averageScore: 0,
    resumesAnalyzed: 0
  };

  get recentActivities() {
    const activities = [
      { icon: 'description', title: 'Resume Analyzed', date: 'Yesterday', score: '85/100', type: 'resume' },
      { icon: 'video_camera_front', title: 'Mock Interview: Frontend', date: '2 days ago', score: '72/100', type: 'interview' },
    ];

    if (this.isAdmin) {
      return activities;
    }
    return activities.filter(a => a.type === 'interview');
  }

  // Scheduling Form
  scheduleRole = '';
  scheduleEmail = 'candidate@example.com';

  constructor(
    private dashboardService: DashboardService,
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) { }

  get isAdmin(): boolean {
    return this.authService.currentUser()?.role === 'Admin';
  }

  get greeting(): string {
    if (this.isAdmin) {
      return 'Welcome Admin';
    }
    const name = this.authService.currentUser()?.name || 'User';
    return `Welcome ${name}`;
  }

  ngOnInit() {
    this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.stats = data;
      },
      error: (err) => console.error('Failed to load dashboard stats', err)
    });
  }

  scheduleInterview() {
    if (!this.scheduleRole) return;

    const body = {
      candidateEmail: this.scheduleEmail,
      role: this.scheduleRole,
      dateTime: new Date()
    };

    this.http.post('https://localhost:7082/api/interview/schedule', body).subscribe({
      next: (res: any) => {
        this.snackBar.open(`Success! Invite sent to ${this.scheduleEmail}. Link generated.`, 'Close', { duration: 5000 });
        console.log('Invite Link:', res.link);
      },
      error: (err) => this.snackBar.open('Failed to schedule interview.', 'Close', { duration: 3000 })
    });
  }
}

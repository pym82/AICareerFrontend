import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    // Auth Routes (No Sidebar)
    {
        path: 'login',
        loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'otp-verification',
        loadComponent: () => import('./auth/otp-verification/otp-verification.component').then(m => m.OtpVerificationComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./auth/register/register.component').then(m => m.RegisterComponent)
    },

    // Main Layout (Protected Features with Sidebar)
    {
        path: '',
        component: MainLayoutComponent,
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

            // Core Features (Protected)
            {
                path: 'dashboard',
                loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
                canActivate: [authGuard]
            },
            {
                path: 'admin',
                loadComponent: () => import('./features/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
                canActivate: [authGuard]
            },
            {
                path: 'admin/interview/:id',
                loadComponent: () => import('./features/admin/interview-review/interview-review.component').then(m => m.InterviewReviewComponent),
                canActivate: [authGuard]
            },
            {
                path: 'profile',
                loadComponent: () => import('./user/profile/profile.component').then(m => m.ProfileComponent),
                canActivate: [authGuard]
            },
            {
                path: 'resume',
                loadComponent: () => import('./features/resume/resume-upload/resume-upload.component').then(m => m.ResumeUploadComponent),
                canActivate: [authGuard]
            },
            {
                path: 'resume/analysis',
                loadComponent: () => import('./features/resume/resume-analysis/resume-analysis.component').then(m => m.ResumeAnalysisComponent),
                canActivate: [authGuard]
            },
            {
                path: 'interview/setup',
                loadComponent: () => import('./features/interview/interview-setup/interview-setup.component').then(m => m.InterviewSetupComponent),
                canActivate: [authGuard]
            },
            {
                path: 'interview/media-check',
                loadComponent: () => import('./features/interview/media-permission/media-permission.component').then(m => m.MediaPermissionComponent),
                canActivate: [authGuard]
            },
            {
                path: 'interview/room',
                loadComponent: () => import('./features/interview/interview-room/interview-room.component').then(m => m.InterviewRoomComponent),
                canActivate: [authGuard]
            },
            {
                path: 'interview/report',
                loadComponent: () => import('./features/interview/interview-report/interview-report.component').then(m => m.InterviewReportComponent),
                canActivate: [authGuard]
            },
            {
                path: 'chat',
                loadComponent: () => import('./features/chat/ai-chat/ai-chat.component').then(m => m.AiChatComponent),
                canActivate: [authGuard]
            },
        ]
    },
    { path: '**', redirectTo: '' }
];

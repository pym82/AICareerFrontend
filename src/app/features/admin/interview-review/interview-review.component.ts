import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { InterviewService, Interview } from '../../../core/services/api/interview.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-interview-review',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, FormsModule, MatSnackBarModule, RouterModule],
    template: `
    <div class="review-container" *ngIf="interview">
      <div class="header">
        <h2>Interview Review - {{ interview.role }}</h2>
        <span class="badge" [ngClass]="{
            'bg-success': interview.status === 'Selected',
            'bg-danger': interview.status === 'Rejected', 
            'bg-warning': interview.status === 'Completed'
        }">{{ interview.status || 'Pending' }}</span>
      </div>

      <div class="row">
        <!-- Video Player -->
        <div class="col-md-8">
            <mat-card class="mb-4">
                <mat-card-header>
                    <mat-card-title>Session Recording</mat-card-title>
                </mat-card-header>
                <mat-card-content>
                    <video controls width="100%" *ngIf="interview.videoRecordingUrl" [src]="getVideoUrl(interview.videoRecordingUrl)"></video>
                    <div *ngIf="!interview.videoRecordingUrl" class="alert alert-secondary">
                        No video recording available.
                    </div>
                </mat-card-content>
            </mat-card>

            <mat-card>
                <mat-card-header>
                    <mat-card-title>AI Analysis Report</mat-card-title>
                    <button mat-stroked-button color="primary" (click)="downloadPdf()">
                        <mat-icon>picture_as_pdf</mat-icon> Download PDF
                    </button>
                </mat-card-header>
                <mat-card-content>
                    <pre class="report-box">{{ interview.detailedReportJson || 'No detailed report available.' }}</pre>
                </mat-card-content>
            </mat-card>
        </div>

        <!-- Review Controls -->
        <div class="col-md-4">
            <mat-card>
                <mat-card-header>
                    <mat-card-title>Admin Decision</mat-card-title>
                </mat-card-header>
                <mat-card-content>
                    <mat-form-field appearance="outline" class="w-100 mt-2">
                        <mat-label>Admin Comments</mat-label>
                        <textarea matInput [(ngModel)]="adminComments" rows="5"></textarea>
                    </mat-form-field>

                    <div class="action-buttons">
                        <button mat-raised-button color="primary" class="w-100 mb-2" (click)="submitReview('Selected')">
                            <mat-icon>check_circle</mat-icon> Select Candidate
                        </button>
                        <button mat-raised-button color="warn" class="w-100" (click)="submitReview('Rejected')">
                            <mat-icon>cancel</mat-icon> Reject Candidate
                        </button>
                    </div>
                </mat-card-content>
            </mat-card>
        </div>
      </div>
    </div>
    <div *ngIf="!interview" class="p-4 text-center">Loading interview details...</div>
  `,
    styles: [`
    .review-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .report-box { background: #f5f5f5; padding: 10px; border-radius: 4px; max-height: 400px; overflow-y: auto; }
    .action-buttons { margin-top: 20px; }
  `]
})
export class InterviewReviewComponent implements OnInit {
    interview?: Interview;
    adminComments = '';

    private route = inject(ActivatedRoute);
    private interviewService = inject(InterviewService);
    private snackBar = inject(MatSnackBar);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadInterview(+id);
        }
    }

    loadInterview(id: number) {
        this.interviewService.getInterviewById(id).subscribe({
            next: (data) => {
                this.interview = data;
                this.adminComments = data.adminComments || '';
            },
            error: (err) => console.error(err)
        });
    }

    getVideoUrl(url: string): string {
        if (!url) return '';
        if (url.startsWith('http')) return url;

        // Remove /api suffix from base URL if present to get root URL
        const baseUrl = environment.apiUrl.replace('/api', '');
        return `${baseUrl}${url}`;
    }

    submitReview(status: string) {
        if (!this.interview?.id) return;

        this.interviewService.reviewInterview(this.interview.id, status, this.adminComments).subscribe({
            next: () => {
                this.snackBar.open(`Candidate ${status}. Email sent.`, 'Close', { duration: 3000 });
                if (this.interview) this.interview.status = status;
            },
            error: () => this.snackBar.open('Failed to submit review.', 'Close', { duration: 3000 })
        });
    }

    downloadPdf() {
        if (!this.interview?.id) return;
        this.interviewService.downloadPdf(this.interview.id).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `interview_report_${this.interview!.id}.pdf`;
                a.click();
                window.URL.revokeObjectURL(url);
            }
        });
    }
}

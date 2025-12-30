import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
    selector: 'app-interview-report',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule, RouterModule],
    template: `
    <div class="report-container">
      <mat-card class="summary-card">
        <mat-card-header>
            <mat-card-title>Interview Analysis Report</mat-card-title>
            <mat-card-subtitle>Overall Score: {{score}}/100</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
            <div class="video-section" *ngIf="videoUrl" style="margin-bottom: 20px; text-align: center;">
                <h3>Interview Recording</h3>
                <video [src]="videoUrl" controls style="width: 100%; max-width: 500px; border-radius: 8px;"></video>
            </div>

            <div class="score-breakdown">
                <div class="score-item">
                    <span>Communication</span>
                    <mat-progress-bar mode="determinate" [value]="communicationScore"></mat-progress-bar>
                    <span>{{communicationScore}}%</span>
                </div>
                <div class="score-item">
                    <span>Technical</span>
                    <mat-progress-bar mode="determinate" [value]="technicalScore"></mat-progress-bar>
                    <span>{{technicalScore}}%</span>
                </div>
                 <div class="score-item">
                    <span>Behavioral</span>
                    <mat-progress-bar mode="determinate" [value]="behavioralScore"></mat-progress-bar>
                    <span>{{behavioralScore}}%</span>
                </div>
            </div>

            <div class="feedback-section">
                <h3>AI Feedback</h3>
                <p>{{feedback}}</p>
            </div>

             <div class="risk-section" *ngIf="cheatingRisk > 20">
                <h3 style="color: red;">Cheating Risk Detected: {{cheatingRisk}}%</h3>
                <p>Detailed analysis suggests potential screen switching or audio anomalies.</p>
            </div>
        </mat-card-content>
        <mat-card-actions>
            <button mat-raised-button color="primary" routerLink="/dashboard">Back to Dashboard</button>
            <button mat-stroked-button color="accent">Download PDF</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
    styles: [`
    .report-container { padding: 20px; display: flex; justify-content: center; }
    .summary-card { width: 600px; padding: 20px; }
    .score-breakdown { margin: 20px 0; display: flex; flex-direction: column; gap: 15px; }
    .score-item { display: grid; grid-template-columns: 100px 1fr 50px; align-items: center; gap: 10px; }
    .feedback-section { background: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 20px; }
    .risk-section { margin-top: 20px; border: 1px solid red; padding: 10px; border-radius: 8px; }
  `]
})
export class InterviewReportComponent implements OnInit {
    score = 0;
    communicationScore = 0;
    technicalScore = 0;
    behavioralScore = 0;
    cheatingRisk = 0;
    feedback = '';
    videoUrl = '';

    constructor(private route: ActivatedRoute) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.score = +params['score'] || 0;
            this.videoUrl = params['video'] ? 'https://localhost:7082' + params['video'] : '';

            // In a real scenario, we'd fetch the full interview details by ID here
            // For now, we mock or parse basic params passed
            this.communicationScore = 75;
            this.technicalScore = 85;
            this.behavioralScore = 80;
            this.cheatingRisk = +params['risk'] > 0 ? 80 : 5;
            this.feedback = "Candidate showed strong technical skills but hesitated on behavioral questions. Good eye contact.";
        });
    }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResumeService } from '../../../core/services/api/resume.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-resume-analysis',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatChipsModule,
    RouterModule
  ],
  templateUrl: './resume-analysis.component.html',
  styles: [`
    .analysis-container { padding: 20px; max-width: 900px; margin: 0 auto; }
    .score-circle {
      width: 150px;
      height: 150px;
      border-radius: 50%;
      border: 10px solid #4caf50;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 3rem;
      font-weight: bold;
      color: #2e7d32;
      margin: 0 auto;
    }
    .score-label { text-align: center; margin-top: 10px; color: #666; }
  `]
})
export class ResumeAnalysisComponent {
  mockAnalysis: any = null;

  constructor(private resumeService: ResumeService) { }

  ngOnInit() {
    this.resumeService.getMyResumes().subscribe(resumes => {
      if (resumes && resumes.length > 0) {
        // Get the most recent one (assuming backend sorts likely by ID desc or we just take the last uploaded)
        // Actually our Repo returns generic list, likely chronological. Let's take the last one or sorts.
        const latest = resumes[resumes.length - 1];

        let feedback: any = {};
        try {
          feedback = JSON.parse(latest.feedbackJson || '{}');
        } catch { }

        this.mockAnalysis = {
          score: latest.atsScore || 0,
          summary: "AI Analysis Complete",
          strengths: feedback.strengths || [],
          improvements: feedback.weaknesses || [],
          skillsFound: feedback.skills || []
        };
      }
    });
  }
}

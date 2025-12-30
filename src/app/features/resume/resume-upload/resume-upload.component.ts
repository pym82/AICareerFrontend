import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ResumeService } from '../../../core/services/api/resume.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  selector: 'app-resume-upload',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './resume-upload.component.html',
  styles: [`
    .upload-container {
      display: flex;
      justify-content: center;
      padding-top: 50px;
    }
    mat-card {
      width: 500px;
      padding: 30px;
      text-align: center;
    }
    .drop-zone {
      border: 2px dashed #ccc;
      border-radius: 10px;
      padding: 40px;
      margin: 20px 0;
      cursor: pointer;
      transition: background 0.3s;
    }
    .drop-zone:hover {
      background-color: #f9f9f9;
    }
    .upload-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
      color: #666;
      margin-bottom: 10px;
    }
  `]
})
export class ResumeUploadComponent {
  isUploading = false;

  constructor(private router: Router, private resumeService: ResumeService) { }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.simulateUpload(file);
    }
  }

  simulateUpload(file: File) {
    this.isUploading = true;
    this.resumeService.uploadResume(file).subscribe({
      next: (resume) => {
        this.isUploading = false;
        // Ideally pass resume Data to analysis component or just navigate
        this.router.navigate(['/resume/analysis']);
      },
      error: (err) => {
        this.isUploading = false;
        console.error('Upload failed', err);
      }
    });
  }
}

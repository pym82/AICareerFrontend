import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { MediaService } from '../../../core/services/media.service';

@Component({
    selector: 'app-media-permission',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatCheckboxModule, FormsModule],
    template: `
    <div class="permission-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Interview Setup</mat-card-title>
          <mat-card-subtitle>We need access to your camera and microphone.</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content class="content">
          <div class="video-preview">
            <video #videoElement autoplay playsinline muted></video>
            <div *ngIf="!streamActive" class="placeholder">
              <mat-icon>videocam_off</mat-icon>
              <p>Camera is off</p>
            </div>
          </div>
          
          <div class="checks">
            <mat-checkbox [(ngModel)]="cameraAllowed" disabled>Camera Access</mat-checkbox>
            <mat-checkbox [(ngModel)]="micAllowed" disabled>Microphone Access</mat-checkbox>
            <mat-checkbox [(ngModel)]="screenAllowed" disabled>Screen Share Access (Optional for now)</mat-checkbox>
          </div>

          <div class="error" *ngIf="errorMsg">{{ errorMsg }}</div>
        </mat-card-content>
        <mat-card-actions align="end">
          <button mat-stroked-button color="warn" (click)="deny()">Cancel</button>
          <button mat-raised-button color="primary" (click)="allow()" [disabled]="streamActive">Allow Access</button>
          <button mat-raised-button color="accent" (click)="proceed()" [disabled]="!streamActive">Start Interview</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
    styles: [`
    .permission-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background: #f5f5f5;
    }
    mat-card {
      width: 500px;
      padding: 20px;
    }
    .content {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 20px 0;
    }
    .video-preview {
      width: 100%;
      height: 300px;
      background: #000;
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      justify-content: center;
      align-items: center;
      margin-bottom: 20px;
    }
    video {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .placeholder {
      color: #fff;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .checks {
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: 100%;
    }
    .error {
      color: red;
      margin-top: 10px;
    }
  `]
})
export class MediaPermissionComponent {
    streamActive = false;
    cameraAllowed = false;
    micAllowed = false;
    screenAllowed = false;
    errorMsg = '';

    constructor(private mediaService: MediaService, private router: Router) { }

    async allow() {
        try {
            const stream = await this.mediaService.getPermissions();
            const videoElement = document.querySelector('video');
            if (videoElement) {
                videoElement.srcObject = stream;
                this.streamActive = true;
                this.cameraAllowed = true;
                this.micAllowed = true;
            }
        } catch (err) {
            this.errorMsg = 'Could not access camera/microphone. Please allow permissions.';
        }
    }

    proceed() {
        this.router.navigate(['/interview/room']);
    }

    deny() {
        this.router.navigate(['/dashboard']);
    }
}

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatSnackBarModule
  ],
  templateUrl: './profile.component.html',
  styles: [`
    .profile-container {
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }
    .full-width {
      width: 100%;
      margin-bottom: 15px;
    }
    .toggle-section {
      margin: 15px 0;
    }
  `]
})
export class ProfileComponent {
  profileForm: FormGroup;
  isLoading = false;

  domains = ['Health', 'Finance', 'Career', 'Study'];
  languages = ['English', 'Hindi', 'Spanish', 'French'];

  constructor(private fb: FormBuilder, private snackBar: MatSnackBar) {
    this.profileForm = this.fb.group({
      domain: ['Career'],
      language: ['English'],
      emailNotifications: [true],
      smsNotifications: [true]
    });
  }

  onSave() {
    this.isLoading = true;
    setTimeout(() => {
      this.isLoading = false;
      console.log('Profile Saved:', this.profileForm.value);
      this.snackBar.open('Preferences Saved Successfully!', 'Close', { duration: 3000 });
    }, 1000);
  }
}

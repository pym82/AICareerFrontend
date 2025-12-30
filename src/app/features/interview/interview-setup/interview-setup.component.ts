import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-interview-setup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './interview-setup.component.html',
  styles: [`
    .setup-container {
      display: flex;
      justify-content: center;
      padding-top: 50px;
    }
    mat-card {
      width: 500px;
      padding: 30px;
    }
    .full-width {
      width: 100%;
      margin-bottom: 20px;
    }
  `]
})
export class InterviewSetupComponent {
  setupForm: FormGroup;
  roles = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist'];
  difficulties = ['Beginner', 'Intermediate', 'Advanced'];

  constructor(private fb: FormBuilder, private router: Router, private route: ActivatedRoute) {
    this.setupForm = this.fb.group({
      role: ['', Validators.required],
      difficulty: ['Intermediate', Validators.required]
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['role']) {
        this.setupForm.patchValue({ role: params['role'] });
      }
    });
  }

  onStart() {
    if (this.setupForm.valid) {
      // Pass config to room via query params or state
      this.router.navigate(['/interview/room'], {
        queryParams: this.setupForm.value
      });
    }
  }
}

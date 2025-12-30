import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, MatListModule, MatIconModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styles: [`
    .active-link {
      background-color: rgba(0, 0, 0, 0.05);
      border-right: 3px solid #3f51b5;
    }
  `]
})
export class SidebarComponent {
  constructor(public authService: AuthService) { }

  get isAdmin(): boolean {
    return this.authService.currentUser()?.role === 'Admin';
  }

  get dashboardLink(): string {
    return this.isAdmin ? '/admin' : '/dashboard';
  }
}

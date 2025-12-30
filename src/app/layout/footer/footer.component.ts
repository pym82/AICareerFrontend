import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-footer',
    standalone: true,
    imports: [CommonModule],
    template: `
    <footer class="footer py-3 bg-light text-center">
      <div class="container">
        <span class="text-muted">© 2024 AI Career Copilot. All rights reserved.</span>
      </div>
    </footer>
  `,
    styles: [`
    .footer {
      position: relative;
      bottom: 0;
      width: 100%;
      height: 60px;
    }
  `]
})
export class FooterComponent { }

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
    selector: 'app-main-layout',
    standalone: true,
    imports: [
        CommonModule,
        MatSidenavModule,
        RouterModule,
        NavbarComponent,
        SidebarComponent,
        FooterComponent
    ],
    templateUrl: './main-layout.component.html',
    styles: [`
    .sidenav-container {
      height: 100vh;
    }
    .sidenav {
      width: 250px;
    }
    .content {
      padding: 20px;
      min-height: calc(100vh - 64px - 60px); /* Height minus navbar and footer */
    }
  `]
})
export class MainLayoutComponent { }

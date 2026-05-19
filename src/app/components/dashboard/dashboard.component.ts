import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink,
    MatToolbarModule, MatButtonModule,
    MatIconModule, MatCardModule,
    MatSidenavModule, MatListModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: any;

  menuItems = [
    { icon: 'people',          label: 'Students',      route: 'students' },
    { icon: 'person',          label: 'Teachers',      route: 'teachers' },
    { icon: 'check_circle',    label: 'Attendance',    route: 'attendance' },
    { icon: 'payment',         label: 'Fees',          route: 'fees' },
    { icon: 'grade',           label: 'Grades',        route: 'grades' },
    { icon: 'schedule',        label: 'Timetable',     route: 'timetable' },
    { icon: 'family_restroom', label: 'Parent Portal', route: 'parents' },
  ];

  constructor(private authService: AuthService, private router: Router) {}

 ngOnInit() {
  this.currentUser = this.authService.getCurrentUser();
  
}

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
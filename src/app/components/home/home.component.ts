import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  currentUser: any;
  currentTime = '';
  greeting = '';

  stats = [
    { icon: 'people',       label: 'Students',      value: '245', color: '#1976d2', route: 'students' },
    { icon: 'person',       label: 'Teachers',       value: '32',  color: '#388e3c', route: 'teachers' },
    { icon: 'check_circle', label: 'Attendance',     value: '94%', color: '#f57c00', route: 'attendance' },
    { icon: 'payment',      label: 'Fees Collected', value: '89%', color: '#7b1fa2', route: 'fees' },
  ];

  modules = [
    { icon: 'people',          label: 'Students',      desc: 'Manage student records',      color: '#1976d2', route: 'students' },
    { icon: 'person',          label: 'Teachers',       desc: 'Manage teacher profiles',     color: '#388e3c', route: 'teachers' },
    { icon: 'check_circle',    label: 'Attendance',     desc: 'Track daily attendance',      color: '#f57c00', route: 'attendance' },
    { icon: 'payment',         label: 'Fee Management', desc: 'Handle fee collection',       color: '#7b1fa2', route: 'fees' },
    { icon: 'grade',           label: 'Grades',         desc: 'Manage exam results',         color: '#c62828', route: 'grades' },
    { icon: 'schedule',        label: 'Timetable',      desc: 'Class schedule management',   color: '#00838f', route: 'timetable' },
    { icon: 'family_restroom', label: 'Parent Portal',  desc: 'Parent communication hub',   color: '#4527a0', route: 'parents' },
  ];

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.setGreeting();
    setInterval(() => this.setGreeting(), 60000);
  }

  setGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) this.greeting = 'Good Morning';
    else if (hour < 17) this.greeting = 'Good Afternoon';
    else this.greeting = 'Good Evening';

    const now = new Date();
    this.currentTime = now.toLocaleDateString('en-PK', {
      weekday: 'long', year: 'numeric',
      month: 'long', day: 'numeric'
    });
  }
}
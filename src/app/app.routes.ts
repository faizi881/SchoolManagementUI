import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { HomeComponent } from './components/home/home.component';
import { StudentsComponent } from './components/students/students.component';
import { TeachersComponent } from './components/teachers/teachers.component';
import { AttendanceComponent } from './components/attendance/attendance.component';
import { FeesComponent } from './components/fees/fees.component';
import { GradesComponent } from './components/grades/grades.component';
import { TimetableComponent } from './components/timetable/timetable.component';
import { ParentsComponent } from './components/parents/parents.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard],
    children: [
      { path: '', component: HomeComponent },
      { path: 'students', component: StudentsComponent },
      { path: 'teachers', component: TeachersComponent },
      { path: 'attendance', component: AttendanceComponent },
      { path: 'fees', component: FeesComponent },
      { path: 'grades', component: GradesComponent },
      { path: 'timetable', component: TimetableComponent },
      { path: 'parents', component: ParentsComponent },
    ]
  },
  { path: '**', redirectTo: 'login' }
];